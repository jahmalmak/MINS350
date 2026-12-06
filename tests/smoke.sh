#!/usr/bin/env bash
# cURL smoke test for the Student Event App API.
# Usage: BASE_URL=http://localhost:3000/api ./tests/smoke.sh
# Env vars:
#   BASE_URL       API base URL (default http://localhost:3000/api)
#   TEST_USER_ID   user_profile.user_id to act as (default: seed user Maya Thompson)
#   API_TOKEN      optional bearer token, sent if set (the local API does not require one yet)
# Exits non-zero on the first failed check.
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000/api}"
BASE_URL="${BASE_URL%/}"
TEST_USER_ID="${TEST_USER_ID:-a0000000-0000-4000-8000-000000000001}"
AUTH=()
if [[ -n "${API_TOKEN:-}" ]]; then AUTH=(-H "Authorization: Bearer ${API_TOKEN}"); fi

PASS=0
FAIL=0
BODY="$(mktemp)"
trap 'rm -f "$BODY"' EXIT

# check <name> <expected_status> <method> <path> [json_body] [grep_pattern]
check() {
  local name="$1" expected="$2" method="$3" path="$4" data="${5:-}" pattern="${6:-}"
  local args=(-s -o "$BODY" -w '%{http_code}' -X "$method" "${AUTH[@]}" -H 'Content-Type: application/json')
  [[ -n "$data" ]] && args+=(--data "$data")
  local status
  status="$(curl "${args[@]}" "${BASE_URL}${path}" || echo 000)"
  if [[ "$status" != "$expected" ]]; then
    echo "FAIL  $name — expected $expected, got $status: $(head -c 300 "$BODY")"
    FAIL=$((FAIL + 1))
    return
  fi
  if [[ -n "$pattern" ]] && ! grep -q -- "$pattern" "$BODY"; then
    echo "FAIL  $name — response missing '$pattern': $(head -c 300 "$BODY")"
    FAIL=$((FAIL + 1))
    return
  fi
  echo "PASS  $name ($status)"
  PASS=$((PASS + 1))
}

echo "Smoke testing ${BASE_URL} as user ${TEST_USER_ID}"

# Reads
check "GET health"              200 GET "/health" "" '"database":"connected"'
check "GET categories"          200 GET "/categories" "" '"category_name"'
check "GET events"              200 GET "/events" "" '"event_name"'
EVENT_IDS="$(grep -o '"event_id":"[0-9a-f-]\{36\}"' "$BODY" | cut -d'"' -f4 | awk '!seen[$0]++' || true)"
EVENT_ID="$(echo "$EVENT_IDS" | head -1)"
if [[ -z "$EVENT_ID" ]]; then echo "FAIL  no events returned; run db/02_seed.sql"; exit 1; fi
check "GET event details"       200 GET "/events/${EVENT_ID}" "" '"going_count"'
check "GET nearby events (map)" 200 GET "/events?lat=37.3352&lng=-121.8811&radius_miles=5" "" '"distance_miles"'
check "GET organizations"       200 GET "/organizations" "" '"organization_name"'
check "GET user profile"        200 GET "/users/${TEST_USER_ID}" "" '"interests"'
check "GET notifications"       200 GET "/users/${TEST_USER_ID}/notifications" ""
check "GET saved events"        200 GET "/users/${TEST_USER_ID}/saved-events" ""
SAVED="$(cat "$BODY")"
check "GET RSVPs"               200 GET "/users/${TEST_USER_ID}/rsvps" ""
RSVPS="$(cat "$BODY")"

# Writes use an event the user has neither saved nor RSVP'd, and undo themselves, so seed data is unchanged.
WRITE_ID=""
for id in $EVENT_IDS; do
  if [[ "$SAVED" != *"$id"* && "$RSVPS" != *"$id"* ]]; then WRITE_ID="$id"; break; fi
done
if [[ -z "$WRITE_ID" ]]; then echo "FAIL  user ${TEST_USER_ID} has saved/RSVP'd every event; set TEST_USER_ID"; exit 1; fi
check "POST save event"         201 POST "/users/${TEST_USER_ID}/saved-events" "{\"event_id\":\"${WRITE_ID}\"}" '"saved_event_id"'
check "POST duplicate save"     409 POST "/users/${TEST_USER_ID}/saved-events" "{\"event_id\":\"${WRITE_ID}\"}"
check "DELETE saved event"      204 DELETE "/users/${TEST_USER_ID}/saved-events/${WRITE_ID}"
check "PUT RSVP"                200 PUT "/users/${TEST_USER_ID}/rsvps/${WRITE_ID}" '{"status":"interested"}' '"status":"interested"'
check "DELETE RSVP"             204 DELETE "/users/${TEST_USER_ID}/rsvps/${WRITE_ID}"

# Error handling
check "GET invalid event id"    400 GET "/events/not-a-uuid"
check "GET unknown user"        404 GET "/users/00000000-0000-4000-8000-000000000000"
check "POST invalid event"      400 POST "/events" '{"event_name":""}'
check "PUT invalid RSVP status" 400 PUT "/users/${TEST_USER_ID}/rsvps/${WRITE_ID}" '{"status":"maybe"}'

echo "----"
echo "${PASS} passed, ${FAIL} failed"
[[ "$FAIL" -eq 0 ]]
