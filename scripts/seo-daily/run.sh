#!/usr/bin/env bash
# SEO page pipeline, one run. It is a daily check, not a daily page. Each run may:
#
#   1. write one new guide, when a backlog topic clears the demand threshold and the
#      overlap checks, at most topics.weeklyCap times in topics.capWindowDays days;
#   2. propose a refresh of one existing guide, at most refresh.weeklyCap times in the
#      same window, and not the same guide again for refresh.cooldownDays;
#   3. review the generated guides' Search Console numbers, every review.everyDays days,
#      and propose a merge, a noindex or a new title where the numbers call for it.
#
# Each opens its own pull request:
#   "New page: ..."  with the label new-page
#   "Refresh: ..."   with the label refresh
#   "Proposal: ..."  with the label proposal
# The review can also pause all writing by opening an issue labelled seo-paused; nothing
# is written while one is open. When nothing is due, the run logs why and stops.
#
# Nothing reaches the site without a person merging. A merged page is deployed by
# deploy/auto-deploy.sh, which cron runs every 15 minutes in the live checkout.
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
REFRESH_LABEL="refresh"
PROPOSAL_LABEL="proposal"
PAUSE_LABEL="seo-paused"
TODAY="$(date -u +%F)"
GENERATED="src/content/generated"
LLMS="public/llms.txt"

log() { echo "[$(date -u +%FT%TZ)] $*"; }
# In a dry run, a command that would change something is printed instead of run.
would() { if [ -n "$DRY_RUN" ]; then log "dry run, would run: $*"; else "$@"; fi; }

cd "$BOT_DIR"

# A GitHub token for this job only. When the clone's .env holds GH_TOKEN or GITHUB_TOKEN,
# gh uses it for every call below, and so does git, whose credential helper is gh. The
# login gh keeps for the machine (used by other jobs on this box) is left alone. Without
# such a line, that login is used.
if [ -z "${GH_TOKEN:-}" ] && [ -f .env ]; then
  TOKEN_LINE="$(grep -m1 -E '^(GH_TOKEN|GITHUB_TOKEN)=' .env || true)"
  TOKEN_VALUE="${TOKEN_LINE#*=}"
  TOKEN_VALUE="${TOKEN_VALUE%\"}"; TOKEN_VALUE="${TOKEN_VALUE#\"}"
  TOKEN_VALUE="${TOKEN_VALUE%\'}"; TOKEN_VALUE="${TOKEN_VALUE#\'}"
  [ -n "$TOKEN_VALUE" ] && export GH_TOKEN="$TOKEN_VALUE"
  unset TOKEN_LINE TOKEN_VALUE
fi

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
ensure_label "$REFRESH_LABEL" "A proposed refresh of an existing guide" 1D76DB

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

# Backlog, rejected log, declined pull requests, refresh log and reports live on the seo-state branch.
would npm run --silent seo:state -- pull

OPEN_NEW="$(open_titles "$NEW_LABEL")"
NEW_DATES="$(opened_dates "$NEW_LABEL")"
OPEN_REFRESH="$(open_titles "$REFRESH_LABEL")"
REFRESH_DATES="$(opened_dates "$REFRESH_LABEL")"

# A pull request the reviewer closed without merging is a rejection. A closed new page:
# the topic is never written again. A closed refresh: the guide is left alone for the
# refresh cooldown, as if it had been refreshed.
if gh pr list --state closed --limit 200 --json number,title,body,mergedAt,closedAt,labels > "$OUT/closed.json"; then
  npm run --silent seo:declined -- "$OUT/closed.json" ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"} || log "closed pull requests could not be recorded"
else
  log "closed pull requests could not be read"
fi

# Search data refreshes itself when it is old enough; the backlog is rebuilt from it every run.
npm run --silent seo:research -- ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"} || log "search research failed; using the data already collected"
SEO_AVOID="$OPEN_NEW" npm run --silent seo:topics -- ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"} > "$OUT/backlog.txt" || { log "building the backlog failed"; cat "$OUT/backlog.txt"; exit 1; }
[ -n "$DRY_RUN" ] && cat "$OUT/backlog.txt"

# The performance review can pause writing by opening an issue labelled seo-paused.
# Nothing is written while one is open; closing it resumes.
PAUSED="$(gh issue list --state open --label "$PAUSE_LABEL" --limit 1 --json number --jq '.[0].number // empty' 2>/dev/null || true)"

# ---- 1. A new page ---------------------------------------------------------------------
OPEN_COUNT="$(printf '%s' "$OPEN_NEW" | grep -c . || true)"
if [ -n "$PAUSED" ]; then
  log "new page: writing is paused by issue #$PAUSED; close it to resume"
elif [ "$OPEN_COUNT" -ge "$MAX_OPEN" ]; then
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

# ---- 2. A refresh of an existing guide -------------------------------------------------
if [ -n "$PAUSED" ]; then
  log "refresh: writing is paused by issue #$PAUSED; close it to resume"
elif printf '%s\n' "$REFRESH_DATES" | grep -q "^$TODAY"; then
  log "refresh: one was already opened today"
else
  log "refresh: looking for a guide that is due"
  set +e
  SEO_AVOID="$OPEN_NEW" SEO_RECENT_REFRESH_DATES="$REFRESH_DATES" SEO_OPEN_REFRESH_TITLES="$OPEN_REFRESH" npm run --silent seo:refresh -- --out-dir "$OUT" ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"}
  STATUS=$?
  set -e
  case "$STATUS" in
    0) if [ -n "$DRY_RUN" ]; then log "refresh: dry run; a real run would now open a pull request labelled $REFRESH_LABEL"; else open_pr "refresh" "$REFRESH_LABEL" "Refresh guide"; fi ;;
    3) log "refresh: failed the quality gate twice; logged, no pull request" ;;
    4) log "refresh: nothing proposed this run (reason above)" ;;
    *) log "refresh: failed with status $STATUS" ;;
  esac
  back_to_main
  would npm run --silent seo:state -- push "Pipeline run $TODAY: refresh step"
fi

# ---- 3. Performance review -------------------------------------------------------------
# Runs when the last review is at least review.everyDays old. It writes a report to the
# state branch, prepares proposal pull requests (it never changes a page itself), hands
# refresh candidates to step 2 of later runs, and may pause writing.
set +e
npm run --silent seo:review -- --out-dir "$OUT" ${SEO_FLAGS[@]+"${SEO_FLAGS[@]}"} > "$OUT/review.txt"
STATUS=$?
set -e
case "$STATUS" in
  0)
    if [ -n "$DRY_RUN" ]; then
      cat "$OUT/review.txt"
      log "review: dry run; a real run would save the report and open a pull request for each proposal above"
    else
      log "review: done; report saved on the seo-state branch under reports/"
      COUNT="$(cat "$OUT/proposal-count.txt" 2>/dev/null || echo 0)"
      ensure_label "$PROPOSAL_LABEL" "A change proposed by the performance review" D93F0B
      i=0
      while [ "$i" -lt "$COUNT" ]; do
        if npm run --silent seo:review -- --apply "$i" --out-dir "$OUT"; then
          open_pr "proposal" "$PROPOSAL_LABEL" "Review proposal"
        else
          log "review: proposal $i could not be prepared"
          back_to_main
        fi
        i=$((i + 1))
      done
      if [ -f "$OUT/pause.md" ] && [ -z "$PAUSED" ]; then
        ensure_label "$PAUSE_LABEL" "Open = the SEO pipeline writes nothing" B60205
        # Needs a token that may write issues. If it cannot, say so loudly and carry on:
        # the review report on the state branch still records the reason.
        if URL="$(gh issue create --title "SEO pipeline paused: the performance review needs a look" --label "$PAUSE_LABEL" --body-file "$OUT/pause.md" 2>&1)"; then
          log "review: writing is now paused; see $URL"
        else
          log "review: A PAUSE WAS CALLED FOR BUT THE ISSUE COULD NOT BE OPENED ($URL). Give the GitHub token 'Issues: read and write'. Writing continues until then."
        fi
      fi
      npm run --silent seo:state -- push "Pipeline run $TODAY: performance review"
    fi
    ;;
  4) log "review: $(tail -n 1 "$OUT/review.txt")" ;;
  *) log "review: failed with status $STATUS"; cat "$OUT/review.txt" ;;
esac

log "run finished"
