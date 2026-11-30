#!/usr/bin/env bash
# The smoke hook of the pr-preview add-on, which runs from the repository root
# after the preview image is built and loaded. It starts the image the way
# prod-2 starts a preview, under an unprivileged UID that is not the image's
# user, with a read-only root, and waits until the site answers. Portfolio has
# no database, so there are no migrations to run.
set -euo pipefail

container=pr-preview-smoke
# Seconds the app has to answer. Only the hook's tests shorten it.
deadline=$((SECONDS + ${PR_PREVIEW_SMOKE_SECONDS:-60}))
trap 'docker rm --force "$container" >/dev/null 2>&1 || true' EXIT

fail() {
  echo "::error::$1"
  docker logs "$container" || true
  exit 1
}

# The options mirror the preview container on prod-2 (personal-infra's
# pr-previews module), except its network. The app's port is published to a
# port Docker picks on loopback, so a server that already listens on the
# runner can't answer in the app's place.
docker run --detach --name "$container" \
  --publish 127.0.0.1::3000 \
  --user 200000:200000 \
  --env HOME=/tmp \
  --env NODE_ENV=production \
  --env PORT=3000 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,nodev,size=64m \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --cpus 0.75 \
  --memory 512m \
  --pids-limit 128 \
  --no-healthcheck \
  "$PR_PREVIEW_APP_IMAGE" >/dev/null
test "$(docker inspect --format '{{json .Config.Healthcheck.Test}}' "$container")" = '["NONE"]'
test "$(docker inspect --format '{{.HostConfig.NanoCpus}}' "$container")" = 750000000
address=$(docker port "$container" 3000/tcp | head -n 1)
[[ "$address" =~ ^127\.0\.0\.1:[1-9][0-9]*$ ]] || fail "Docker published the app on '$address', not on a loopback port"

while :; do
  if [ "$(docker inspect --format '{{.State.Running}}' "$container")" != true ]; then
    fail "The preview container stopped before it answered"
  fi
  remaining=$((deadline - SECONDS))
  if [ "$remaining" -le 0 ]; then
    fail "The preview container did not answer on / in time"
  fi
  # A request that stalls must not outlast the deadline.
  if curl --fail --silent --output /dev/null --max-time "$((remaining < 5 ? remaining : 5))" "http://$address/"; then
    exit 0
  fi
  sleep 0.5
done
