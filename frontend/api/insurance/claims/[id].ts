import type { VercelRequest, VercelResponse } from "@vercel/node";
import { requireApiKey } from "../../_lib/auth.js";
import { withCors } from "../../_lib/cors.js";
import { HttpError, sendError } from "../../_lib/errors.js";

// A claim's own id, amount and status live on claims-submission-service
// (/api/claims_submission/{id}); the patient's name lives on patients-service
// (/api/patients/{patient_id}). claims-status-service rows have their own id
// (a status row id plus a claim_id), so they are not a source for insurance_id.
const UPSTREAM_TIMEOUT_MS = 5000;

type Upstream = { name: string; envVar: string };
const CLAIMS: Upstream = { name: "claims-submission-service", envVar: "CLAIMS_API_URL" };
const PATIENTS: Upstream = { name: "patients-service", envVar: "PATIENTS_API_URL" };

function baseUrl(up: Upstream): string {
  const base = process.env[up.envVar] ?? process.env.GATEWAY_BASE_URL;
  if (!base) throw new HttpError(500, "misconfigured", `${up.envVar} (or GATEWAY_BASE_URL) not set`);
  return base.replace(/\/+$/, "");
}

const NOT_FOUND = Symbol("not found");

// Returns NOT_FOUND on 404; every other failure is a 502 naming the upstream. The body is returned as
// received: callers must check it is what they asked for before using any field from it.
async function getJson(up: Upstream, path: string): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(`${baseUrl(up)}${path}`, {
      headers: { Authorization: `Bearer ${process.env.GATEWAY_API_KEY ?? ""}`, Accept: "application/json" },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(502, "upstream_unavailable", `${up.name} could not be reached`, {
      upstream: up.name,
    });
  }
  if (res.status === 404) return NOT_FOUND;
  if (!res.ok) {
    throw new HttpError(502, "upstream_error", `${up.name} responded ${res.status}`, {
      upstream: up.name,
      status: res.status,
    });
  }
  try {
    return await res.json();
  } catch {
    throw new HttpError(502, "upstream_error", `${up.name} returned a non-JSON body`, {
      upstream: up.name,
    });
  }
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

// A plain decimal id: a positive safe integer, or its canonical digit string.
function plainId(x: unknown): number | null {
  const n = typeof x === "string" && /^[1-9][0-9]*$/.test(x) ? Number(x) : x;
  return typeof n === "number" && Number.isSafeInteger(n) && n > 0 ? n : null;
}

function rejectClaim(requestedId: number, answer: unknown): never {
  const returnedId = isRecord(answer) && Number.isSafeInteger(answer.id) && (answer.id as number) > 0 ? answer.id : null;
  console.warn(JSON.stringify({ event: "upstream_claim_rejected", requested_id: requestedId, returned_id: returnedId }));
  throw new HttpError(502, "upstream_error", `${CLAIMS.name} did not return the requested claim`, {
    upstream: CLAIMS.name,
  });
}

async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  try {
    requireApiKey(req);
    if (req.method !== "GET") {
      throw new HttpError(405, "method_not_allowed", "only GET is supported");
    }
    const rawId = req.query.id;
    const id = plainId(rawId);
    if (typeof rawId !== "string" || id === null) throw new HttpError(400, "bad_id", "id must be a positive integer");

    const answer = await getJson(CLAIMS, `/api/claims_submission/${id}`);
    if (answer === NOT_FOUND) throw new HttpError(404, "not_found", `no claim with id ${id}`);

    const patientId = isRecord(answer) ? plainId(answer.patient_id) : null;
    if (
      !isRecord(answer) ||
      answer.id !== id ||
      patientId === null ||
      typeof answer.amount !== "number" ||
      !Number.isFinite(answer.amount) ||
      typeof answer.status !== "string" ||
      answer.status === ""
    ) {
      rejectClaim(id, answer);
    }
    const claim = answer as { amount: number; status: string };

    const patient = await getJson(PATIENTS, `/api/patients/${patientId}`);
    if (patient === NOT_FOUND) {
      throw new HttpError(502, "upstream_error", `the patient for claim ${id} was not found`, {
        upstream: PATIENTS.name,
        status: 404,
      });
    }
    const names = isRecord(patient) ? [patient.first_name, patient.last_name] : [];
    if (
      !isRecord(patient) ||
      plainId(patient.id) !== patientId ||
      !names.every((n) => typeof n === "string" || n === null)
    ) {
      throw new HttpError(502, "upstream_error", `${PATIENTS.name} did not return the requested patient`, {
        upstream: PATIENTS.name,
      });
    }

    res.status(200).json({
      insurance_id: id,
      patient_name: `${patient.first_name ?? ""} ${patient.last_name ?? ""}`.trim(),
      amount: claim.amount,
      status: claim.status,
    });
  } catch (err) {
    sendError(res, err);
  }
}

export default withCors(handler);
