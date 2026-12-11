#!/usr/bin/env bash
# Checks, after a run of the "Insurance claims outage" collection, the two things its requests cannot see:
#   AC3  patients-service was not called for a rejected claim (the healthy simulation on :4300 logged exactly one
#        patients call: the control request for claim 1)
#   AC5  the service logged each rejection with the requested and returned id only, and no claim fields
# Needs the healthy simulation (scripts/dev-sim.sh start) and the claims-wrong service instance
# (SERVE_PORT=4403 CLAIMS_API_URL=http://localhost:4301/claims-wrong scripts/dev-insurance.sh start) to have been
# used for the run. Both logs must be fresh: scripts/dev-sim.sh clear empties the simulation's call log, and the
# service log is emptied only when an instance is started, so stop any leftover instance first (a service that is
# already running does not clear it) or the AC5 lines can be left over from an earlier run. SERVE_LOG overrides the
# service log path. Prints one PASS or FAIL line per check.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STATE="${TMPDIR:-/tmp}/insurance-sim"
SERVE_LOG="${SERVE_LOG:-$STATE/serve.log}"
fail=0

check() { # name, command...
  local name="$1"; shift
  if "$@" >/dev/null 2>&1; then echo "PASS $name"; else echo "FAIL $name"; fail=$((fail + 1)); fi
}

patients_calls="$("$ROOT/scripts/dev-sim.sh" calls | grep -c '^patients' || true)"
check "AC3 patients-service called once (the control), not for the 5 rejected claims (saw $patients_calls)" \
  test "$patients_calls" -eq 1

check "AC5 log names requested 2 and returned 77" grep -q 'claims response rejected requested_id=2 returned_id=77$' "$SERVE_LOG"
for id in 3 4 5 6; do
  check "AC5 log names requested $id and returned invalid" grep -q "claims response rejected requested_id=$id returned_id=invalid\$" "$SERVE_LOG"
done
check "AC5 log has no claim fields from a rejected response" \
  bash -c "! grep -E '987\\.65|leaked-status|Z99\\.9|patient_id|diagnosis' '$SERVE_LOG'"

exit "$fail"
