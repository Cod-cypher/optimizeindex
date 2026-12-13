#!/usr/bin/env bash
# SEO page pipeline, one run. It is a daily check, not a daily page. Each run may:
#
#   1. write one new guide, when a backlog topic clears the demand threshold and the
#      overlap checks, at most topics.weeklyCap times in topics.capWindowDays days.
#
# It opens a pull request ("New page: ...", label new-page). When nothing is due, the run
# logs why and stops. Nothing reaches the site without a person merging, and this site
# has no auto-deploy: a merged page goes live on the next manual deploy.
#
# Runs in a clone of the repository kept only for this job, never the live checkout,
# because it switches branches and resets to origin/main. See "SEO page pipeline" in
# DEPLOY.md.
#
#   bash scripts/seo-daily/run.sh              a real run
#   bash scripts/seo-daily/run.sh --dry-run    say what each step would do: nothing is
#                                              fetched into the tree, committed, pushed
#                                              or opened, and no state is saved
#
#   SEO_BOT_DIR    the dedicated clone                     (default /opt/optimizeindex-seo-bot)
#   SEO_LIVE_DIR   the live checkout, which is refused     (default /opt/optimizeindex)
#
# Every threshold comes from scripts/seo-daily/config.json; none is set here.
#
# Needs: git with push access to origin, gh logged in, node/npm, flock, and
# ANTHROPIC_API_KEY in $SEO_BOT_DIR/.env.

set -euo pipefail

DRY_RUN=""
[ "${1:-}" = "--dry-run" ] && DRY_RUN="1"

BOT_DIR="${SEO_BOT_DIR:-/opt/optimizeindex-seo-bot}"
LIVE_DIR="${SEO_LIVE_DIR:-/opt/optimizeindex}"
NEW_LABEL="new-page"
TODAY="$(date -u +%F)"
GENERATED="src/content/generated"
LLMS="public/llms.txt"

log() { echo "[$(date -u +%FT%TZ)] $*"; }
# In a dry run, a command that would change something is printed instead of run.
would() { if [ -n "$DRY_RUN" ]; then log "dry run, would run: $*"; else "$@"; fi; }

cd "$BOT_DIR"

# Never the live checkout: a real run force-checks-out main and cleans generated files.
if [ -z "$DRY_RUN" ] && [ -d "$LIVE_DIR" ] && [ "$(pwd -P)" = "$(cd "$LIVE_DIR" && pwd -P)" ]; then
  log "refusing to run in the live checkout ($LIVE_DIR); use a dedicated clone (SEO_BOT_DIR)"
  exit 1
fi

# One run at a time.
if command -v flock >/dev/null 2>&1; then
  exec 9>"$BOT_DIR/.git/seo-daily.lock"
  if ! flock -n 9; then
    log "another run is in progress; exiting"
    exit 0
  fi
elif [ -z "$DRY_RUN" ]; then
  log "flock is not installed; a real run needs it so two runs cannot overlap"
  exit 1
else
  log "dry run: flock is not installed here, so no lock is taken"
fi

OUT="$(mktemp -d)"
back_to_main() {
  # Leave the clone on main with no leftovers, whatever happened.
  [ -n "$DRY_RUN" ] && return 0
  git checkout -q -f main 2>/dev/null || true
  git clean -q -fd "$GENERATED" 2>/dev/null || true
  git checkout -q -- "$GENERATED" "$LLMS" 2>/dev/null || true
}
cleanup() {
  rm -rf "$OUT"
  back_to_main
}
trap cleanup EXIT

if [ -n "$DRY_RUN" ]; then
  log "dry run in $(pwd -P) on $(git rev-parse --abbrev-ref HEAD): the tree is used as it is"
else
  git fetch -q --prune origin
  git checkout -q -f -B main origin/main
  git clean -q -fd "$GENERATED"
fi

# Every limit comes from config.json.
cfg() { node -p "require('./scripts/seo-daily/config.json').$1"; }
MAX_OPEN="$(cfg topics.maxOpenPullRequests)"
SEO_FLAGS=()
[ -n "$DRY_RUN" ] && SEO_FLAGS=(--dry-run)

ensure_label() { [ -n "$DRY_RUN" ] || gh label create "$1" --description "$2" --color "$3" >/dev/null 2>&1 || true; }
ensure_label "$NEW_LABEL" "A new guide written by the SEO pipeline" 0E8A16

# Pull requests of one kind: titles of the open ones, and when the recent ones were opened.
open_titles() { for l in "$@"; do gh pr list --state open --label "$l" --limit 100 --json title --jq '.[].title'; done; }
opened_dates() { for l in "$@"; do gh pr list --state all --label "$l" --limit 50 --json createdAt --jq '.[].createdAt'; done; }

# Commit what the step wrote, push it on its own branch and open the pull request.
# $1 = branch prefix, $2 = label, $3 = commit verb. A branch left over from an earlier
# run is replaced, so a second run on the same day cannot be blocked by it.
open_pr() {
  local slug branch url
  slug="$(cat "$OUT/slug.txt")"
  branch="$1/$TODAY-$slug"
  # The same checks CI runs: types, and every generated guide against the source of truth.
  npm run --silent lint
  npm run --silent seo:check
  git checkout -q -B "$branch"
  # A new page or a refresh is one JSON file and its llms.txt bullet. A review proposal
  # may also remove a file or add a redirect, so everything under these paths is taken.
  git add -A "$GENERATED" "$LLMS"
  git -c user.name="OptimizeIndex SEO bot" -c user.email="seo-bot@users.noreply.github.com" commit -q -m "$3: $slug"
  git push -q --force origin "$branch"
  url="$(gh pr create --base main --head "$branch" --label "$2" --title "$(cat "$OUT/title.txt")" --body-file "$OUT/body.md")"
  log "opened $url"
  rm -f "$OUT/slug.txt" "$OUT/title.txt" "$OUT/body.md"
  back_to_main
}

# Reinstall dependencies only when the lockfile changed.
if [ -z "$DRY_RUN" ]; then
  LOCK_HASH="$(sha256sum package-lock.json | cut -d' ' -f1)"
  if [ ! -d node_modules ] || [ "$(cat .git/seo-lock-hash 2>/dev/null || true)" != "$LOCK_HASH" ]; then
    log "installing dependencies"
    npm ci --no-audit --no-fund >/dev/null
    # server.ts imports the generated Prisma client; the typecheck needs its types.
    npx prisma generate >/dev/null
    echo "$LOCK_HASH" > .git/seo-lock-hash
  fi
fi

# The published guides are re-checked before anything new is written, so a change to the
# source of truth (a service, a source, a page they link to) shows up in this log.
npm run --silent seo:check || log "A PUBLISHED GENERATED GUIDE NO LONGER PASSES ITS CHECKS (see above). Fix or remove it; the run continues."

# Backlog, rejected log and reports live on the seo-state branch.
would npm run --silent seo:state -- pull

OPEN_NEW="$(open_titles "$NEW_LABEL")"
NEW_DATES="$(opened_dates "$NEW_LABEL")"

# Search data refreshes itself when it is old enough; the backlog is rebuilt from it every run.
npm run --silent seo:research -- ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"} || log "search research failed; using the data already collected"
SEO_AVOID="$OPEN_NEW" npm run --silent seo:topics -- ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"} > "$OUT/backlog.txt" || { log "building the backlog failed"; cat "$OUT/backlog.txt"; exit 1; }
[ -n "$DRY_RUN" ] && cat "$OUT/backlog.txt"

# ---- 1. A new page ---------------------------------------------------------------------
OPEN_COUNT="$(printf '%s' "$OPEN_NEW" | grep -c . || true)"
if [ "$OPEN_COUNT" -ge "$MAX_OPEN" ]; then
  log "new page: $OPEN_COUNT pages are waiting for review (limit $MAX_OPEN); not writing another"
elif printf '%s\n' "$NEW_DATES" | grep -q "^$TODAY"; then
  log "new page: one was already opened today"
else
  log "new page: choosing a topic and writing"
  set +e
  SEO_AVOID="$OPEN_NEW" SEO_RECENT_PR_DATES="$NEW_DATES" npm run --silent seo:generate -- --out-dir "$OUT" ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"}
  STATUS=$?
  set -e
  case "$STATUS" in
    0) if [ -n "$DRY_RUN" ]; then log "new page: dry run; a real run would now commit the guide and open a pull request labelled $NEW_LABEL"; else open_pr "new-page" "$NEW_LABEL" "Add generated guide"; fi ;;
    3) log "new page: failed the quality gate twice; logged as rejected, no pull request" ;;
    4) log "new page: nothing written this run (reason above)" ;;
    *) log "new page: the generator failed with status $STATUS" ;;
  esac
  back_to_main
  would npm run --silent seo:state -- push "Pipeline run $TODAY: new page step"
fi

log "run finished"
