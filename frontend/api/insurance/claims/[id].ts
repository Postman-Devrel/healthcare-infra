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

const DECIMAL_ID = /^[1-9][0-9]*$/;

type Fetched = { found: false } | { found: true; body: unknown };

function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

// A 404 is { found: false }; every other failure is a 502 naming the upstream.
async function getJson(up: Upstream, path: string): Promise<Fetched> {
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
  if (res.status === 404) return { found: false };
  if (!res.ok) {
    throw new HttpError(502, "upstream_error", `${up.name} responded ${res.status}`, {
      upstream: up.name,
      status: res.status,
    });
  }
  try {
    return { found: true, body: await res.json() };
  } catch {
    throw new HttpError(502, "upstream_error", `${up.name} returned a non-JSON body`, {
      upstream: up.name,
    });
  }
}

// The claims service must answer with the claim that was asked for, in the shape the reply is built from.
function acceptClaim(requestedId: number, body: unknown): Record<string, unknown> {
  if (
    isRecord(body) &&
    body.id === requestedId &&
    typeof body.amount === "number" &&
    typeof body.status === "string" &&
    body.status !== ""
  ) {
    return body;
  }
  const returnedId =
    isRecord(body) && typeof body.id === "number" && Number.isSafeInteger(body.id) && body.id > 0
      ? String(body.id)
      : "invalid";
  console.error(`${CLAIMS.name} returned a different or malformed claim: requested=${requestedId} returned=${returnedId}`);
  throw new HttpError(502, "upstream_error", `${CLAIMS.name} returned a claim that does not match the request`, {
    upstream: CLAIMS.name,
  });
}

function isPatientRef(v: unknown): v is number | string {
  if (typeof v === "number") return Number.isSafeInteger(v) && v > 0;
  return typeof v === "string" && DECIMAL_ID.test(v) && Number.isSafeInteger(Number(v));
}

const isTextOrAbsent = (v: unknown): boolean => v === undefined || v === null || typeof v === "string";

function acceptPatient(claimId: number, patientId: number | string, body: unknown): Record<string, unknown> {
  if (isRecord(body) && body.id === Number(patientId) && isTextOrAbsent(body.first_name) && isTextOrAbsent(body.last_name)) {
    return body;
  }
  console.error(`${PATIENTS.name} returned a different or malformed patient for claim ${claimId}`);
  throw new HttpError(502, "upstream_error", `${PATIENTS.name} returned a patient that does not match the claim`, {
    upstream: PATIENTS.name,
  });
}

async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  try {
    requireApiKey(req);
    if (req.method !== "GET") {
      throw new HttpError(405, "method_not_allowed", "only GET is supported");
    }
    const rawId = req.query.id;
    const id = typeof rawId === "string" && DECIMAL_ID.test(rawId) ? Number(rawId) : NaN;
    if (!Number.isSafeInteger(id)) throw new HttpError(400, "bad_id", "id must be a positive integer");

    const claimRes = await getJson(CLAIMS, `/api/claims_submission/${id}`);
    if (!claimRes.found) throw new HttpError(404, "not_found", `no claim with id ${id}`);
    const claim = acceptClaim(id, claimRes.body);

    const patientId = claim.patient_id;
    if (!isPatientRef(patientId)) {
      throw new HttpError(502, "upstream_error", `claim ${id} has no valid patient_id`, {
        upstream: CLAIMS.name,
      });
    }
    const patientRes = await getJson(PATIENTS, `/api/patients/${encodeURIComponent(String(patientId))}`);
    if (!patientRes.found) {
      throw new HttpError(502, "upstream_error", `${PATIENTS.name} has no patient for claim ${id}`, {
        upstream: PATIENTS.name,
        status: 404,
      });
    }
    const patient = acceptPatient(id, patientId, patientRes.body);

    res.status(200).json({
      insurance_id: claim.id,
      patient_name: `${patient.first_name ?? ""} ${patient.last_name ?? ""}`.trim(),
      amount: claim.amount,
      status: claim.status,
    });
  } catch (err) {
    sendError(res, err);
  }
}

export default withCors(handler);
