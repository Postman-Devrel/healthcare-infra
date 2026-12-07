// Opt-in New Relic Node APM agent (the `newrelic` SDK). Off unless NEW_RELIC_APM_ENABLED=true,
// because it patches core modules; the OTel spans in telemetry.ts remain the default signal.
// High-security mode keeps request parameters, SQL and custom events out of the payload (PHI).
export async function loadApmAgent(): Promise<void> {
  if (process.env.NEW_RELIC_APM_ENABLED !== "true" || !process.env.NEW_RELIC_LICENSE_KEY) return;
  process.env.NEW_RELIC_NO_CONFIG_FILE = "true";
  process.env.NEW_RELIC_HIGH_SECURITY = "true";
  process.env.NEW_RELIC_APP_NAME = `${process.env.NEW_RELIC_APP_NAME ?? "myhealthcare-gateway"}-apm`;
  try {
    await import("newrelic");
  } catch (err) {
    console.error("apm agent disabled: load failed", err instanceof Error ? err.name : err);
  }
}
