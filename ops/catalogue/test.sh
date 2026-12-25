#!/usr/bin/env bash
# Full trial of catalogue.sh on this computer: two throwaway stacks with fake APIs and pictures, no real server or key.
#   ./test.sh <development.dump> <production.dump>     (pg_dump -Fc files of local databases)
set -euo pipefail
export MSYS_NO_PATHCONV=1
here=$(cd "$(dirname "$0")" && pwd); work=$(mktemp -d); names=()
trap 'docker rm -f "${names[@]}" > /dev/null 2>&1; rm -rf "$work"' EXIT
fail() { echo "FAIL  $*"; exit 1; }
start() { # stack dump url
  docker run -d --name "ga-cat-$1-db" --network none --tmpfs /var/lib/postgresql/data --label com.docker.compose.project="ga-cat-$1" --label com.docker.compose.service=db \
    -e POSTGRES_USER=gamearc -e POSTGRES_DB=gamearc -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17-alpine > /dev/null
  docker run -d --name "ga-cat-$1-api" --network none --label com.docker.compose.project="ga-cat-$1" --label com.docker.compose.service=api \
    -e PUBLIC_URL="$3" -e R2_BUCKET=fake -w /app node:22 sleep 3600 > /dev/null
  for _ in $(seq 60); do docker exec "ga-cat-$1-db" pg_isready -q -h 127.0.0.1 -U gamearc && break; sleep 1; done
  docker exec -i "ga-cat-$1-db" pg_restore --exit-on-error --no-owner --no-acl -U gamearc -d gamearc < "$2"
}
names=(ga-cat-dev-db ga-cat-dev-api ga-cat-prod-db ga-cat-prod-api)
start dev "$1" https://dev.api.gamearck.com & start prod "$2" https://api.gamearck.com & wait
# A bucket that is a JSON file: every dev/ picture exists, none at the root yet
docker exec -i ga-cat-prod-api sh -c 'mkdir -p node_modules/@aws-sdk/client-s3 && cat > node_modules/@aws-sdk/client-s3/index.js' <<'J'
const fs = require('fs'), F = '/app/bucket.json', b = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {};
class C { constructor(i) { this.i = i; } }
exports.HeadObjectCommand = class extends C {}; exports.CopyObjectCommand = class extends C {};
exports.S3Client = class { async send(c) { const k = c.i.Key;
  if (c instanceof exports.CopyObjectCommand) { b[k] = 'x'; fs.writeFileSync(F, JSON.stringify(b)); return {}; }
  if (k.startsWith('dev/') || b[k]) return { ETag: 'x' }; throw Object.assign(Error('404'), { $metadata: { httpStatusCode: 404 } }); } };
J
sql() { docker exec -i "ga-cat-$1-db" psql -XqAt -v ON_ERROR_STOP=1 -U gamearc -d gamearc -c "$2"; }
run() { DOCKER=docker OUT=$work bash "$here/catalogue.sh" "$@"; }
refuses() { local text=$1; shift; echo YES | run "$@" > "$work/log" 2>&1 && fail "should refuse: $text"; grep -q "$text" "$work/log" || { cat "$work/log"; fail "wrong reason, expected: $text"; }; echo "PASS  refuses: $text"; }
history() { sql prod "SELECT md5(string_agg(o::text, '' ORDER BY id)) FROM orders o" ; sql prod "SELECT md5(string_agg(v::text, '' ORDER BY id)) FROM visitor_events v"; }

start_history=$(history)
run prepare | tee "$work/prepare.log"; out=$(ls -d "$work"/gamearc-catalogue.*)
sql prod 'UPDATE package_prices SET price = price + 1 WHERE id = (SELECT min(id) FROM package_prices)'
refuses 'edited since it was prepared' apply "$out"
sql prod 'UPDATE package_prices SET price = price - 1 WHERE id = (SELECT min(id) FROM package_prices)'
echo no | run apply "$out" > /dev/null 2>&1 && fail 'applied without YES'
echo YES | run apply "$out"
refuses 'already applied' apply "$out"
echo YES | run rollback "$out"
[[ $(history) == "$start_history" ]] || fail 'orders or visits are not exactly as before'
echo 'PASS  orders and visits are exactly as before'
sql dev "UPDATE products SET \"contentEn\" = 'see https://dev.gamearck.com/en' WHERE slug = 'pubg-mobile'"
refuses 'points at Development' prepare
echo 'ALL PASSED'
