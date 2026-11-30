#!/usr/bin/env bash
# The smoke hook of the pr-preview add-on, which runs from the repository root
# after the preview image is built and loaded. It starts the image the way
# prod-2 starts a preview, under an unprivileged UID that is not the image's
# user, with a read-only root, and waits until the site answers. Portfolio has
# no database, so there are no migrations to run.
set -euo pipefail

container=pr-preview-smoke
trap 'docker rm --force "$container" >/dev/null 2>&1 || true' EXIT

# The options mirror the preview container on prod-2 (personal-infra's
# pr-previews module), except its network: host networking lets this script
# reach the app on 127.0.0.1.
docker run --detach --name "$container" --network host \
  --user 200000:200000 \
  --env HOME=/tmp \
  --env NODE_ENV=production \
  --env PORT=3000 \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,nodev,size=64m \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --memory 512m \
  --pids-limit 128 \
  --health-cmd none \
  "$PR_PREVIEW_APP_IMAGE" >/dev/null

for _ in $(seq 1 120); do
  if curl --fail --silent --output /dev/null http://127.0.0.1:3000/; then
    exit 0
  fi
  if [ "$(docker inspect --format '{{.State.Running}}' "$container")" != true ]; then
    echo "::error::The preview container stopped before it answered"
    docker logs "$container" || true
    exit 1
  fi
  sleep 0.5
done
echo "::error::The preview container did not answer on / within a minute"
docker logs "$container" || true
exit 1
