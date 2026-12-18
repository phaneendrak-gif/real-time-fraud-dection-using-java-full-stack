import test from "node:test";
import assert from "node:assert/strict";
import { assess } from "./model.js";
const input = { userId: "demo", amount: 1, country: "IN" };
test("amount threshold and high-risk country", () => {
  assert.equal(assess({ ...input, amount: 9999.99 }, []).fraud, false);
  assert.equal(assess({ ...input, amount: 10000 }, []).fraud, true);
  assert.equal(assess({ ...input, country: "XX" }, []).fraud, true);
});
test("burst uses only this user and the last two minutes", () => {
  const first = assess(input, [], 0),
    second = assess(input, [first], 60000);
  assert.equal(second.fraud, false);
  assert.equal(assess(input, [first, second], 120000).fraud, true);
  assert.equal(assess(input, [first, second], 120001).fraud, false);
  assert.equal(
    assess({ ...input, userId: "other" }, [first, second], 120000).fraud,
    false,
  );
});
