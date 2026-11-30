#!/usr/bin/env bash
# The prepare hook of the pr-preview add-on, which runs from the repository
# root before the preview image builds. It writes the build line the site
# shows, marked as not released.
set -euo pipefail

[[ "$PR_PREVIEW_HEAD_SHA" =~ ^[0-9a-f]{40}$ ]]
test "$(git rev-parse HEAD)" = "$PR_PREVIEW_HEAD_SHA"

jq -n \
  --arg sha "$PR_PREVIEW_HEAD_SHA" \
  --arg title "$(git log -1 --format=%s)" \
  --arg committedOn "$(TZ=Europe/Berlin git log -1 --format=%cd --date=format-local:%Y-%m-%d)" \
  '{commit: {sha: $sha, title: $title, committedOn: $committedOn, released: false}}' \
  >apps/web/src/shared/build-info/data/build-info.json
