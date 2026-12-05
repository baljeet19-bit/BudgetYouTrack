const test = require("node:test");
const assert = require("node:assert/strict");
const spec = require("../config/swagger");

test("Swagger documents each API router's methods and paths", () => {
  const modules = {
    auth: "auth", users: "user", categories: "category", transactions: "transaction",
    budgets: "budget", dashboard: "dashboard", reports: "report", backups: "backup",
  };
  for (const [prefix, name] of Object.entries(modules)) {
    const router = require(`../routes/${name}Routes`);
    for (const { route } of router.stack) {
      if (!route) continue;
      const suffix = route.path === "/" ? "" : route.path.replace(/:(\w+)/g, "{$1}");
      const path = "/api/" + prefix + suffix;
      for (const method of Object.keys(route.methods)) {
        const operation = spec.paths[path]?.[method];
        assert.ok(operation?.responses, `Missing ${method} ${path}`);
        const publicAuth = path === "/api/auth/login" || path === "/api/auth/register";
        const security = method === "get"
          ? [{ cookieAuth: [] }]
          : [{ cookieAuth: [], csrfToken: [] }];
        assert.deepEqual(operation.security ?? spec.security, publicAuth ? [] : security);
      }
    }
  }
});
