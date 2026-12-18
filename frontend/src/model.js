export function assess(input, history, now = Date.now()) {
  const reasons = [];
  if (input.amount >= 10000) reasons.push("Amount ≥ ₹10,000");
  if (input.country === "XX") reasons.push("High-risk country");
  const recent = history.filter(
    (t) =>
      t.userId === input.userId &&
      now - Date.parse(t.timestamp) >= 0 &&
      now - Date.parse(t.timestamp) <= 120000,
  );
  if (recent.length >= 2) reasons.push("3+ transfers in 2 min");
  return {
    ...input,
    id: crypto.randomUUID(),
    timestamp: new Date(now).toISOString(),
    fraud: reasons.length > 0,
    reason: reasons.join(" · "),
  };
}
export function seed() {
  const rows = [];
  [850, 3200, 10500, 600, 120, 2450, 7200, 1860, 12500, 495].forEach(
    (amount, i) => {
      rows.unshift(
        assess(
          {
            amount,
            country: [
              "IN",
              "US",
              "IN",
              "SG",
              "XX",
              "IN",
              "GB",
              "IN",
              "IN",
              "IN",
            ][i],
            userId: "USR-" + (205 + i),
          },
          rows,
          Date.now() - (10 - i) * 95000,
        ),
      );
    },
  );
  return rows;
}
