const assert = require("node:assert/strict");
const { test } = require("node:test");
const app = require("../src/app");
const { listReports, validateReportRequest } = require("../src/reportService");

test("report requests must be JSON objects", () => {
  assert.throws(() => validateReportRequest(null), /Request body must be an object/);
  assert.throws(() => validateReportRequest([]), /Request body must be an object/);
  assert.throws(() => validateReportRequest("report"), /Request body must be an object/);
});

test("report requests accept an empty object and valid date filters", () => {
  assert.deepEqual(validateReportRequest({}), {
    from: undefined,
    to: undefined,
    format: "pdf"
  });
  assert.equal(
    validateReportRequest({ from: "2025-01-01T00:00:00.000Z" }).from.toISOString(),
    "2025-01-01T00:00:00.000Z"
  );
  assert.throws(() => validateReportRequest({ from: 0 }), /from must be a valid ISO date/);
  assert.throws(() => validateReportRequest({ to: null }), /to must be a valid ISO date/);
});

test("report listing rejects invalid pagination before accessing the database", async () => {
  await assert.rejects(listReports({ limit: "1.5" }), /limit must be a positive integer/);
  await assert.rejects(listReports({ skip: "-1" }), /skip must be a non-negative integer/);
});

test("malformed JSON receives a client error without requiring database access", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const response = await fetch(`http://127.0.0.1:${server.address().port}/reports`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{"
  });

  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).error, "string");
});
