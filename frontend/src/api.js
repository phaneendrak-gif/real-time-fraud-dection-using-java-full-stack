export const url = import.meta.env.VITE_TRANSACTIONS_URL?.trim();
export async function request(input) {
  const response = await fetch(url, {
    method: input ? "POST" : "GET",
    headers: input ? { "Content-Type": "application/json" } : {},
    body: input ? JSON.stringify(input) : undefined,
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Error("HTTP " + response.status);
  if (input) return;
  const rows = await response.json();
  if (
    !Array.isArray(rows) ||
    rows.some(
      (t) =>
        !t ||
        t.id == null ||
        !t.userId ||
        !Number.isFinite(t.amount) ||
        typeof t.country !== "string" ||
        typeof t.fraud !== "boolean" ||
        !Number.isFinite(Date.parse(t.timestamp)) ||
        (t.reason != null && typeof t.reason !== "string"),
    )
  )
    throw Error("Unexpected transaction data. Check src/api.js.");
  return rows.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}
