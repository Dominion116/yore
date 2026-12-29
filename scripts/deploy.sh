#!/bin/sh
# Builds Yore and puts it on its Sprite. Families' data lives in ~/yore-data, which this never touches.
#   sh scripts/deploy.sh [sprite] [organisation]
set -eu
export MSYS_NO_PATHCONV=1
SPRITE="${1:-yore}"
ORG="${2:-personal}"
FLY="$(command -v fly || command -v flyctl || echo "$HOME/.fly/bin/flyctl")"

npm run build
"$FLY" sprites checkpoint create -o "$ORG" -s "$SPRITE" --comment "before deploy $(git rev-parse --short HEAD)"

# A dropped connection must never leave half a version behind, so the file is checked after it arrives.
tar -czf dist/yore.tgz -C dist server web
SUM="$(sha256sum dist/yore.tgz | cut -c1-64)"
TRY=1
until "$FLY" sprites file push -o "$ORG" -s "$SPRITE" dist/yore.tgz /tmp/yore.tgz >/dev/null &&
  "$FLY" sprites exec -o "$ORG" -s "$SPRITE" --timeout 60s --no-port-forward -- sha256sum /tmp/yore.tgz | grep -q "$SUM"; do
  if [ "$TRY" -ge 5 ]; then echo "The upload failed, so the old version is still running." >&2; exit 1; fi
  TRY=$((TRY + 1))
  sleep 10
done

"$FLY" sprites exec -o "$ORG" -s "$SPRITE" --timeout 90s --no-port-forward -- sh -c '
  set -eu
  mkdir -p ~/yore ~/yore-data
  chmod 700 ~/yore-data
  rm -rf ~/yore/next
  mkdir ~/yore/next
  tar -xzf /tmp/yore.tgz -C ~/yore/next
  test -f ~/yore/next/server/index.js
  rm -rf ~/yore/previous
  if [ -d ~/yore/current ]; then mv ~/yore/current ~/yore/previous; fi
  mv ~/yore/next ~/yore/current
'

"$FLY" sprites exec -o "$ORG" -s "$SPRITE" --timeout 90s --no-port-forward -- sh -c '
  sprite-env services create http --http-port 8080 --restart always --env YORE_DATA="$HOME/yore-data" --env PORT=8080 -- "$(command -v node)" "$HOME/yore/current/server/index.js" >/dev/null
  sprite-env services restart http >/dev/null 2>&1 || true
  for i in 1 2 3 4 5 6 7 8 9 10; do
    if curl -fs -m 3 localhost:8080/api/health >/dev/null; then echo "Yore is running."; exit 0; fi
    sleep 1
  done
  echo "Yore did not start:" >&2
  sprite-env services logs http --lines 30 >&2
  exit 1
'
