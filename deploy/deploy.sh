#!/bin/sh
# Deploys main to spidder.in. The deploy workflow (.github/workflows/deploy.yml)
# runs it over SSH, with a key that can run nothing else.
#
# It lives on the server at /home/spidder/deploy.sh, outside the checkout, so
# a deploy never rewrites the script that is running it. After changing it here,
# copy it there again:
#
#   install -m 755 deploy/deploy.sh /home/spidder/deploy.sh
#
# It fast-forwards the checkout to origin/main, rebuilds the site and the API,
# restarts what changed, and fails unless both answer afterwards. The API
# applies database migrations as it starts.
set -eu

REPO=${REPO:-/home/spidder/spidder-info}
cd "$REPO"

# One deploy at a time: a second one waits for the first.
exec 9>/home/spidder/deploy.lock
flock -w 1800 9

git() { command git -c 'safe.directory=*' "$@"; }
git fetch -q origin main
# Refuses, rather than overwrite, if the checkout has commits main doesn't.
git merge -q --ff-only origin/main
echo "Deploying $(git log -1 --format='%h %s')"

compose() { docker compose -f docker-compose.prod.yml --env-file .env.prod "$@"; }
compose --progress plain build server web
compose up -d --remove-orphans

# Remove this project's old, now untagged images. Other projects' are left alone.
docker image prune -f --filter label=com.docker.compose.project=spidder-info >/dev/null

answers() {
  compose exec -T "$1" node -e \
    "fetch('$2').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))" 2>/dev/null
}
i=0
until answers web http://localhost:3000/ && answers server http://localhost:4000/health; do
  i=$((i + 1))
  if [ "$i" -ge 30 ]; then
    echo "The site or the API isn't answering after 60 seconds." >&2
    compose ps >&2
    compose logs --tail 40 server web >&2
    exit 1
  fi
  sleep 2
done
echo "Deployed $(git log -1 --format='%h'): the site and the API answer."
