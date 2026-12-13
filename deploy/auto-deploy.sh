#!/usr/bin/env bash
# Deploys the live site whenever origin/main has moved. Run from cron every 15 minutes.
# It does what "Updating the site later" in DEPLOY.md does by hand: pull, install,
# migrate, build, check, restart. The restart happens only if every earlier step
# succeeded, and a build that fails is rolled back, so the site keeps serving the
# previous build.
#
# The same arrangement as the sujood-mats site on this box, with two additions: the
# build gate (npm run verify) must pass, and the previous dist/ is put back when the
# build or the gate fails. Both exist because this site's pages are static files in
# dist/client, served straight from disk: a half-finished build would be live at once.
#
#   APP_DIR    the live checkout     (default /opt/optimizeindex)
#   PM2_NAME   the pm2 process name  (default optimizeindex)
#
#   bash deploy/auto-deploy.sh             deploy if main has moved
#   bash deploy/auto-deploy.sh --dry-run   say whether it would deploy, and what; change nothing
#
# This applies to every push to main, not only merged guides from the SEO pipeline.
#
# A commit whose deploy failed is not retried until a newer commit arrives; the reason is
# in this script's log. To retry the same commit: rm .git/auto-deploy-failed

set -euo pipefail

APP_DIR="${APP_DIR:-/opt/optimizeindex}"
PM2_NAME="${PM2_NAME:-optimizeindex}"
DRY_RUN=""
[ "${1:-}" = "--dry-run" ] && DRY_RUN="1"

log() { echo "[$(date -u +%FT%TZ)] $*"; }

cd "$APP_DIR"

exec 9>"$APP_DIR/.git/auto-deploy.lock"
flock -n 9 || exit 0

git fetch -q origin main
REMOTE="$(git rev-parse origin/main)"
LOCAL="$(git rev-parse HEAD)"

if [ -n "$DRY_RUN" ]; then
  if [ "$LOCAL" = "$REMOTE" ]; then
    log "dry run: the live checkout is at ${LOCAL:0:7}, the same as origin/main; nothing to deploy"
  elif [ "$(cat .git/auto-deploy-failed 2>/dev/null || true)" = "$REMOTE" ]; then
    log "dry run: ${REMOTE:0:7} already failed to deploy and would not be retried until a newer commit arrives"
  else
    log "dry run: would deploy ${LOCAL:0:7} -> ${REMOTE:0:7} ($(git rev-list --count "$LOCAL..$REMOTE") commit(s)): install, migrate, build, verify, restart $PM2_NAME. Nothing was changed."
  fi
  exit 0
fi

[ "$LOCAL" = "$REMOTE" ] && exit 0
[ "$(cat .git/auto-deploy-failed 2>/dev/null || true)" = "$REMOTE" ] && exit 0

restore_dist() {
  # Put the previous build back, so the static pages on disk are the ones that were live.
  if [ -d dist.previous ]; then
    rm -rf dist
    mv dist.previous dist
  fi
}

fail() {
  restore_dist
  echo "$REMOTE" > .git/auto-deploy-failed
  log "DEPLOY FAILED at ${REMOTE:0:7}: $1. The site keeps running the previous build."
  exit 1
}

log "deploying ${REMOTE:0:7}"

# Never overwrite edits someone made by hand on the server.
git diff --quiet && git diff --cached --quiet || fail "the live checkout has uncommitted changes"
git merge -q --ff-only origin/main || fail "main cannot be fast-forwarded"

# --include=dev: the build needs tsx, esbuild, typescript and tailwindcss, which are
# devDependencies and are skipped when NODE_ENV=production is set in the environment.
npm ci --include=dev --no-audit --no-fund >/dev/null || fail "npm ci"
npx prisma generate >/dev/null || fail "prisma generate"
npx prisma migrate deploy >/dev/null || fail "database migration"

# Keep the build that is live until the new one has passed the gate.
rm -rf dist.previous
[ -d dist ] && cp -a dist dist.previous
npm run --silent build >/dev/null || fail "build"
npm run --silent verify > .git/auto-deploy-verify.log 2>&1 || fail "the build gate (npm run verify) did not pass; see .git/auto-deploy-verify.log"

pm2 restart "$PM2_NAME" >/dev/null || fail "pm2 restart"

rm -rf dist.previous
rm -f .git/auto-deploy-failed
log "deployed ${REMOTE:0:7}"
