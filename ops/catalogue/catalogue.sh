#!/usr/bin/env bash
# Publishes Development's catalogue (products, prices, texts, pictures, home page, pages) to Production. Runs on the VPS,
# where both databases live. Guide: docs/CATALOGUE_MIGRATION.md
#
#   ./catalogue.sh prepare          backs up both, compares, rehearses on a throwaway copy. Changes nothing live
#   ./catalogue.sh apply <folder>   copies pictures, then changes Production's catalogue in one transaction. Asks for YES
#   ./catalogue.sh rollback <folder>  puts the catalogue back as it was before that apply. Asks for YES
#
# Customers, staff, orders, payments, sessions, supplier keys and stock, and store switches are never written.
set -euo pipefail
umask 077
export LC_ALL=C
here=$(cd "$(dirname "$0")" && pwd)
DOCKER=${DOCKER:-sudo docker}
PROD_URL=https://api.gamearck.com
DEV_URL=https://dev.api.gamearck.com
stop() { echo "STOP: $*" >&2; exit 1; }
d() { $DOCKER "$@"; }

find_stack() { # public url -> "api-container db-container"
  local c api= db project
  for c in $(d ps -q --filter label=com.docker.compose.service=api); do
    [[ $(d exec "$c" printenv PUBLIC_URL || true) =~ ^"$1"/?$ ]] || continue
    [[ -z $api ]] || stop "two APIs answer to $1"
    api=$c
  done
  [[ -n $api ]] || stop "no running API for $1 (still deploying?)"
  project=$(d inspect -f '{{index .Config.Labels "com.docker.compose.project"}}' "$api")
  db=$(d ps -q --filter "label=com.docker.compose.project=$project" --filter label=com.docker.compose.service=db)
  [[ $db =~ ^[0-9a-f]+$ ]] || stop "expected one database for $1"
  echo "$api $db"
}
q() { d exec -i "$1" psql -XqAt -v ON_ERROR_STOP=1 -U gamearc -d gamearc "${@:2}"; }
export_rows() { # container: the catalogue as rows. Nothing is written: the transaction is rolled back
  { echo "BEGIN ISOLATION LEVEL REPEATABLE READ; SET LOCAL TIME ZONE 'UTC';"; cat "$here/view.sql" "$here/export.sql"; echo 'ROLLBACK;'; } | q "$1"
}
catalogue_only() { grep -vE '^(item_|zone|link)' "$1"; }
fingerprint() { # container: the catalogue's, computed the way merge.sql does
  { echo "BEGIN; SET LOCAL TIME ZONE 'UTC';"; cat "$here/view.sql"; echo "SELECT md5(string_agg(md5(tbl || doc::text), '' ORDER BY tbl, doc->>'id')) FROM cat; ROLLBACK;"; } | q "$1"
}
merge() { # container rows expected-fingerprint publish(yes|no)
  { echo "BEGIN; SET LOCAL TIME ZONE 'UTC'; SET LOCAL ga.expect = '$3'; SET LOCAL ga.publish = '$4';"
    cat "$here/view.sql"
    echo 'CREATE TEMP TABLE src (tbl text NOT NULL, doc jsonb NOT NULL) ON COMMIT DROP; COPY src FROM STDIN;'
    cat "$2"; echo '\.'
    cat "$here/merge.sql"; echo 'COMMIT;'; } | q "$1"
}
protected() { # what must never change: everything outside the catalogue, minus what a live shop writes by itself
  q "$1" -c "SELECT 'customers and staff ' || count(*) || ' ' || coalesce(md5(string_agg(id || email || role || coalesce(password, ''), '' ORDER BY id)), '-') FROM users" \
    -c "SELECT 'orders ' || count(*) || ' ' || coalesce(md5(string_agg(id || status || \"totalPrice\"::text, '' ORDER BY id)), '-') FROM orders" \
    -c "SELECT 'order attempts ' || count(*) FROM order_attempts" \
    -c "SELECT 'suppliers ' || md5(string_agg(slug || \"isActive\" || \"apiBaseUrl\" || coalesce(settings::text, ''), '' ORDER BY slug)) FROM providers" \
    -c "SELECT 'store switches ' || md5(string_agg(key || value::text, '' ORDER BY key)) FROM store_settings s, jsonb_each(to_jsonb(s)) WHERE key !~ '^(announcement|homeMeta|storeMeta)'"
}
backup() { # container file
  d exec "$1" pg_dump -U gamearc -d gamearc -Fc > "$2"
  d exec -i "$1" pg_restore --exit-on-error --file=/dev/null < "$2" || stop "backup $2 cannot be read"
}
pictures() { # rows mode(check|copy)
  local keys
  keys=$(grep -oE '(/uploads|images\.gamearck\.com)/[a-z]+/[0-9a-f-]{36}\.(webp|png|jpg)' "$1" | sed -E 's#^(/uploads|images\.gamearck\.com)/##' | sort -u | sed 's/.*/"&",/')
  { echo "const mode = '$2', keys = [$keys];"; cat "$here/images.cjs"; } | d exec -i "$prod_api" node -
}
show() { grep $'^result\t' "$1" | awk -F'\t' 'BEGIN { printf "%-28s %8s %8s %8s\n", "", "removed", "added", "changed" } $3 + $4 + $5 > 0 { printf "%-28s %8d %8d %8d\n", $2, $3, $4, $5; n++ } END { if (!n) print "nothing to change" }'; }
stacks() {
  [[ $DOCKER != sudo* ]] || sudo -v
  read -r prod_api prod_db <<< "$(find_stack $PROD_URL)"
  read -r dev_api dev_db <<< "$(find_stack $DEV_URL)"
  [[ -n ${prod_db:-} && -n ${dev_db:-} && $prod_db != "$dev_db" ]] || stop 'expected two separate databases'
}
confirm() { local answer; read -r -p "$1 Type YES to continue: " answer; [[ $answer == YES ]] || stop 'nothing was changed'; }
folder() { [[ -n ${1:-} && -f $1/READY ]] || stop 'give the folder a finished "prepare" printed'; out=$(cd "$1" && pwd); (cd "$out" && sha256sum -c --quiet SHA256SUMS) || stop 'files in the folder changed'; }

prepare() {
  stacks
  out=$(mktemp -d "${OUT:-$HOME}/gamearc-catalogue.XXXXXXXX")
  local image box ready=
  backup "$prod_db" "$out/production.dump"; backup "$dev_db" "$out/development.dump"
  echo 'PASS  both databases backed up, both backups readable'
  local m='SELECT migration_name || checksum FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL ORDER BY 1'
  [[ $(q "$prod_db" -c "$m") == "$(q "$dev_db" -c "$m")" ]] || stop 'the databases have different migrations: deploy the same code to Production first'
  # Development's own picture folder becomes Production's (the bucket root)
  export_rows "$dev_db" | sed -E 's#/uploads/dev/#/uploads/#g; s#images\.gamearck\.com/dev/#images.gamearck.com/#g' > "$out/development.rows"
  export_rows "$prod_db" > "$out/production.rows"
  fingerprint "$prod_db" > "$out/production.fingerprint"
  pictures "$out/development.rows" check

  # Rehearsal: Production's backup in a container with no network, gone at the end
  image=$(d inspect -f '{{.Image}}' "$prod_db")
  box=$(d run -d --network none --tmpfs /var/lib/postgresql/data --label gamearc.purpose=catalogue-rehearsal -e POSTGRES_USER=gamearc -e POSTGRES_DB=gamearc -e POSTGRES_HOST_AUTH_METHOD=trust "$image")
  trap "$DOCKER rm -f $box > /dev/null" EXIT
  for _ in $(seq 60); do d exec "$box" pg_isready -q -h 127.0.0.1 -U gamearc && ready=1 && break; sleep 1; done
  [[ -n $ready ]] || stop 'the rehearsal database did not start'
  d exec -i "$box" pg_restore --exit-on-error --no-owner --no-acl -U gamearc -d gamearc < "$out/production.dump"
  # Orders in progress belong to the live check, not to the rehearsal
  q "$box" -c "UPDATE orders SET status = 'COMPLETED' WHERE status IN ('PAID', 'PROCESSING')" -c "UPDATE providers SET \"syncStatus\" = 'IDLE'"
  local before; before=$(protected "$box")
  merge "$box" "$out/development.rows" "$(cat "$out/production.fingerprint")" yes > "$out/rehearsal.tsv"
  cmp <(export_rows "$box" | catalogue_only -) <(catalogue_only "$out/development.rows") || stop 'rehearsal: the result is not Development'
  echo 'PASS  rehearsal: the copy now equals Development'
  merge "$box" "$out/development.rows" '' yes | awk -F'\t' '$1 == "result" { n += $3 + $4 + $5 } END { exit n > 0 }' || stop 'rehearsal: a second run still changed something'
  echo 'PASS  rehearsal: a second run changes nothing'
  { cat "$out/production.rows"; grep $'^link\t' "$out/rehearsal.tsv" || true; } > "$out/undo.rows"
  merge "$box" "$out/undo.rows" "$(fingerprint "$box")" no > /dev/null
  cmp <(export_rows "$box" | catalogue_only -) <(catalogue_only "$out/production.rows") || stop 'rehearsal: rollback is not exact'
  [[ $(protected "$box") == "$before" ]] || stop 'rehearsal: something outside the catalogue changed'
  rm "$out/undo.rows"
  echo 'PASS  rehearsal: rollback is exact; customers, orders, suppliers and switches untouched'

  { echo "Development -> Production, prepared $(date -u +%FT%TZ)"; echo; show "$out/rehearsal.tsv"; echo
    { echo 'BEGIN; CREATE TEMP TABLE src (tbl text NOT NULL, doc jsonb NOT NULL) ON COMMIT DROP; COPY src FROM STDIN;'
      cat "$out/development.rows"; echo '\.'; cat "$here/manifest.sql"; echo 'ROLLBACK;'; } | q "$box"
  } > "$out/manifest.txt"
  (cd "$out" && sha256sum development.rows production.rows production.fingerprint manifest.txt ./*.dump > SHA256SUMS)
  touch "$out/READY"
  head -45 "$out/manifest.txt"
  echo; echo "Full change list: $out/manifest.txt"
  echo "Nothing live was changed. Read the list, then: ./catalogue.sh apply $out"
}

apply() {
  folder "${1:-}"; stacks
  [[ ! -f $out/APPLIED ]] || stop 'this folder was already applied: prepare again'
  confirm "This makes Production's catalogue the same as Development's, as listed in $out/manifest.txt."
  backup "$prod_db" "$out/production-before-apply.dump"
  echo 'PASS  fresh Production backup'
  pictures "$out/development.rows" copy
  local before; before=$(protected "$prod_db")
  merge "$prod_db" "$out/development.rows" "$(cat "$out/production.fingerprint")" yes > "$out/applied.tsv" || stop 'nothing was changed'
  touch "$out/APPLIED"
  fingerprint "$prod_db" > "$out/applied.fingerprint"
  show "$out/applied.tsv"
  cmp <(export_rows "$prod_db" | catalogue_only -) <(catalogue_only "$out/development.rows") || stop 'Production differs from the prepared rows: was something edited just now?'
  echo 'PASS  Production now equals the prepared catalogue'
  unchanged "$before"
  echo "To undo: ./catalogue.sh rollback $out"
}

rollback() {
  folder "${1:-}"; stacks
  [[ -f $out/APPLIED ]] || stop 'this folder was never applied'
  confirm "This puts Production's catalogue back as it was before $out was applied. Pictures stay (nothing uses them)."
  backup "$prod_db" "$out/production-before-rollback.dump"
  local before; before=$(protected "$prod_db")
  { cat "$out/production.rows"; grep $'^link\t' "$out/applied.tsv" || true; } > "$out/undo.rows"
  merge "$prod_db" "$out/undo.rows" "$(cat "$out/applied.fingerprint")" no > "$out/rolled-back.tsv" || stop 'nothing was changed'
  mv "$out/APPLIED" "$out/ROLLED-BACK"
  show "$out/rolled-back.tsv"
  cmp <(export_rows "$prod_db" | catalogue_only -) <(catalogue_only "$out/production.rows") || stop 'Production differs from the saved rows: was something edited just now?'
  echo 'PASS  the catalogue is back as it was'
  unchanged "$before"
}

unchanged() { # a live shop takes orders and sign-ups meanwhile, so a difference is shown, not treated as a failure
  local now; now=$(protected "$prod_db")
  if [[ $now == "$1" ]]; then echo 'PASS  customers, orders, suppliers and switches untouched'
  else echo 'CHECK something changed meanwhile (new orders or sign-ups are normal):'; diff <(echo "$1") <(echo "$now") || true; fi
}

case ${1:-} in
  prepare) prepare ;;
  apply | rollback) "$1" "${2:-}" ;;
  *) sed -n '2,10p' "$0"; exit 1 ;;
esac
