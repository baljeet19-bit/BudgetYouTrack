const assert = require("node:assert/strict");
const { test } = require("node:test");
const express = require("express");

const clientOrigin = "http://localhost:5173";
const swaggerOrigin = "https://docs.example.test";
process.env.CLIENT_URL = clientOrigin;
process.env.SWAGGER_URL = swaggerOrigin;
process.env.JWT_SECRET = "csrf-test-only";

const db = require("../config/db");
const { csrfProtection, createCsrfToken } = require("../middleware/csrfProtection");
const { generateToken, jwtAuthMiddleware } = require("../middleware/authMiddleware");

function status(middleware, method, headers = {}, token) {
  let result = 200;
  const req = { method, get: (key) => headers[key], cookies: { token } };
  const res = { status(code) { result = code; return this; }, json() {} };
  middleware(req, res, () => {});
  return result;
}

test("API validates write origins before every API router, including backup restore", async (t) => {
  t.mock.method(db, "query", async () => []);
  const listening = new Promise((resolve) => {
    t.mock.method(express.application, "listen", function () { resolve(this); });
    require("../server");
  });
  const app = await listening;
  const stack = app.router.stack;
  const guardIndex = stack.findIndex(({ handle }) => handle === csrfProtection);
  for (const prefix of ["auth", "users", "categories", "transactions", "budgets", "dashboard", "reports", "backups"]) {
    const routeIndex = stack.findIndex((layer) =>
      Array.isArray(layer.handle.stack) &&
      layer.matchers.some((match) => match("/api/" + prefix)));
    assert.ok(guardIndex >= 0 && routeIndex > guardIndex, prefix);
  }

  for (const method of ["GET", "HEAD", "OPTIONS"]) {
    assert.equal(status(csrfProtection, method), 200);
  }
  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    for (const origin of [undefined, "null", clientOrigin + ".example.test"]) {
      assert.equal(status(csrfProtection, method, { Origin: origin }), 403);
    }
    for (const origin of [clientOrigin, swaggerOrigin]) {
      assert.equal(status(csrfProtection, method, { Origin: origin }), 200);
    }
  }
});

test("authenticated writes require a token from the current login session", () => {
  const session = generateToken(1);
  const csrfToken = createCsrfToken(session);
  const otherSession = generateToken(1);
  assert.notEqual(session, otherSession);
  assert.equal(status(jwtAuthMiddleware, "GET", {}, session), 200);
  assert.equal(status(jwtAuthMiddleware, "POST", {}, session), 403);
  assert.equal(status(jwtAuthMiddleware, "POST", { "X-CSRF-Token": "invalid" }, session), 403);
  assert.equal(status(jwtAuthMiddleware, "POST", { "X-CSRF-Token": csrfToken }, otherSession), 403);
  assert.equal(status(jwtAuthMiddleware, "POST", { "X-CSRF-Token": csrfToken }, session), 200);
  assert.equal(status(jwtAuthMiddleware, "POST", { "X-CSRF-Token": csrfToken }), 401);
});
