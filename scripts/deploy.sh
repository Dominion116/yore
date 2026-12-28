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

tar -czf - -C dist server web | "$FLY" sprites exec -o "$ORG" -s "$SPRITE" --stdin --no-port-forward -- sh -c '
  set -eu
  mkdir -p ~/yore ~/yore-data
  chmod 700 ~/yore-data
  rm -rf ~/yore/next
  mkdir ~/yore/next
  tar -xzf - -C ~/yore/next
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
