const swaggerJsdoc = require("swagger-jsdoc");
const path = require("node:path");

const options = {
  failOnErrors: true,

  definition: {
    openapi: "3.0.3",

    info: {
      title: "BudgetYouTrack API",
      version: "1.0.0",
      description: "Log in to set the session cookie. Paste data.csrfToken from login or GET /api/users/me into the CSRF authorization field to make authenticated writes.",
    },

    servers: [
      {
        url: "/",
        description: "Current server",
      },
    ],

    components: {
      parameters: {
        Month: {
          name: "month", in: "query", required: true,
          schema: { $ref: "#/components/schemas/Month" },
        },
        Id: { name: "id", in: "path", required: true, schema: { type: "string" } },
      },
      schemas: {
        Month: { type: "string", pattern: "^[1-9][0-9]{3}-(0[1-9]|1[0-2])$", example: "2026-12" },
        Amount: {
          type: "string", pattern: "^[0-9]{1,14}([.][0-9]{1,2})?$",
          description: "Positive amount with up to two decimal places.", example: "250.00",
        },
        Credentials: {
          type: "object", required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "demo@example.com" },
            password: { type: "string", format: "password", example: "Example123!" },
          },
        },
        Registration: {
          allOf: [
            { $ref: "#/components/schemas/Credentials" },
            { type: "object", properties: {
              name: { type: "string", maxLength: 255 },
              password: { type: "string", minLength: 8, maxLength: 30,
                description: "Include uppercase, lowercase, a number and a symbol. Maximum 72 UTF-8 bytes." },
            } },
          ],
        },
        Transaction: {
          type: "object", required: ["title", "amount", "type", "categoryId", "date"],
          properties: {
            title: { type: "string", maxLength: 255, example: "Lunch" },
            amount: { oneOf: [
              { $ref: "#/components/schemas/Amount" },
              { type: "number", minimum: 0, exclusiveMinimum: true, multipleOf: 0.01 },
            ] },
            type: { type: "string", enum: ["income", "expense"] },
            categoryId: { type: "string", description: "An existing category owned by the user." },
            date: { type: "string", format: "date", example: "2026-12-01" },
          },
        },
        Budget: {
          type: "object", required: ["categoryId", "month", "amount"],
          properties: {
            categoryId: { type: "string", description: "An existing category owned by the user." },
            month: { $ref: "#/components/schemas/Month" },
            amount: { $ref: "#/components/schemas/Amount" },
          },
        },
      },
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
        },
        csrfToken: {
          type: "apiKey",
          in: "header",
          name: "X-CSRF-Token",
        },
      },
    },

    security: [
      {
        cookieAuth: [],
      },
    ],
  },

  apis: [path.join(__dirname, "../routes/*.js")],
};

const swaggerSpec = swaggerJsdoc(options);
for (const path of Object.values(swaggerSpec.paths)) {
  for (const method of ["post", "put", "delete", "patch"]) {
    const operation = path[method];
    if (operation && !operation.security) {
      operation.security = [{ cookieAuth: [], csrfToken: [] }];
    }
  }
}

module.exports = swaggerSpec;
