import { absoluteUrl } from "@/lib/utils";

/** OpenAPI 3.1 document for the PostLayer `/v1` surface. */
export function buildOpenApiDocument() {
  const server = absoluteUrl("/api");
  return {
    openapi: "3.1.0",
    info: {
      title: "PostLayer API",
      version: "1.0.0",
      description:
        "Versioned unified REST API for connecting Meta accounts, uploading media, publishing, scheduling, and webhooks. Responses never fake successful publishes.",
      contact: { name: "PostLayer", url: absoluteUrl("/") },
    },
    servers: [{ url: server, description: "Current deployment" }],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "API key",
          description: "Workspace API key (`pl_live_…`). Also accepted via `X-Api-Key`.",
        },
      },
      parameters: {
        IdempotencyKey: {
          name: "Idempotency-Key",
          in: "header",
          required: false,
          schema: { type: "string", maxLength: 128 },
          description: "Replay-safe key for POST mutations (24h TTL).",
        },
      },
      schemas: {
        Error: {
          type: "object",
          properties: {
            success: { const: false },
            error: {
              type: "object",
              properties: {
                code: { type: "string" },
                message: { type: "string" },
                details: {},
              },
              required: ["code", "message"],
            },
          },
        },
        Account: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            provider: { type: "string" },
            displayName: { type: "string" },
            externalAccountId: { type: "string" },
            status: { type: "string" },
            avatarUrl: { type: "string", nullable: true },
          },
        },
        Post: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            status: { type: "string" },
            body: { type: "string", nullable: true },
            mediaUrls: { type: "array", items: { type: "string" } },
            scheduledAt: { type: "string", format: "date-time", nullable: true },
            publishedAt: { type: "string", format: "date-time", nullable: true },
            targets: { type: "array", items: { type: "object" } },
          },
        },
      },
    },
    security: [{ ApiKeyAuth: [] }],
    paths: {
      "/v1/health": {
        get: {
          security: [],
          summary: "API health",
          responses: {
            "200": {
              description: "Service status (no secrets)",
            },
          },
        },
      },
      "/v1/accounts": {
        get: {
          summary: "List connected social accounts",
          responses: { "200": { description: "Account list" } },
        },
      },
      "/v1/accounts/{id}": {
        get: {
          summary: "Get one connected account",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: { "200": { description: "Account" }, "404": { description: "Not found" } },
        },
        delete: {
          summary: "Disconnect account (clears tokens)",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: { "200": { description: "Disconnected" } },
        },
      },
      "/v1/media": {
        post: {
          summary: "Request media upload (presigned URL when S3 signer is live)",
          parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["filename", "contentType", "byteSize"],
                  properties: {
                    filename: { type: "string" },
                    contentType: { type: "string" },
                    byteSize: { type: "integer" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Presign ready" },
            "501": { description: "Presign not implemented" },
            "503": { description: "S3 not configured" },
          },
        },
        get: {
          summary: "Media upload requirements",
          responses: { "200": { description: "Requirements" } },
        },
      },
      "/v1/posts": {
        get: {
          summary: "List posts (history)",
          parameters: [
            {
              name: "status",
              in: "query",
              schema: {
                type: "string",
                enum: [
                  "draft",
                  "scheduled",
                  "publishing",
                  "published",
                  "failed",
                  "canceled",
                ],
              },
            },
            {
              name: "limit",
              in: "query",
              schema: { type: "integer", default: 25, maximum: 100 },
            },
          ],
          responses: { "200": { description: "Post list" } },
        },
        post: {
          summary: "Publish immediately or schedule",
          parameters: [{ $ref: "#/components/parameters/IdempotencyKey" }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["socialAccountIds"],
                  properties: {
                    socialAccountIds: {
                      type: "array",
                      items: { type: "string", format: "uuid" },
                      minItems: 1,
                    },
                    text: { type: "string" },
                    mediaUrls: {
                      type: "array",
                      items: { type: "string", format: "uri" },
                    },
                    scheduledAt: {
                      type: "string",
                      format: "date-time",
                      description: "ISO-8601 future time for durable scheduling",
                    },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Published or scheduled" },
            "409": { description: "Duplicate content" },
            "502": { description: "Upstream platform error" },
          },
        },
      },
      "/v1/posts/{id}": {
        get: {
          summary: "Post status",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: { "200": { description: "Post with targets" } },
        },
      },
      "/v1/posts/{id}/cancel": {
        post: {
          summary: "Cancel a scheduled post",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            "200": { description: "Canceled" },
            "409": { description: "Not cancelable" },
          },
        },
      },
      "/v1/analytics": {
        get: {
          summary: "Analytics where the platform supports it",
          parameters: [
            {
              name: "postId",
              in: "query",
              schema: { type: "string", format: "uuid" },
            },
            {
              name: "socialAccountId",
              in: "query",
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: {
            "200": { description: "Insights or honest unsupported notice" },
            "501": { description: "Not supported for this target" },
          },
        },
      },
      "/v1/webhooks": {
        get: {
          summary: "List webhooks",
          responses: { "200": { description: "Webhooks" } },
        },
        post: {
          summary: "Create webhook",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["url", "events"],
                  properties: {
                    url: { type: "string", format: "uri" },
                    events: {
                      type: "array",
                      items: { type: "string" },
                    },
                    description: { type: "string" },
                  },
                },
              },
            },
          },
          responses: { "201": { description: "Created (secret shown once)" } },
        },
      },
      "/v1/webhooks/{id}": {
        delete: {
          summary: "Revoke webhook",
          parameters: [
            {
              name: "id",
              in: "path",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
          ],
          responses: { "200": { description: "Revoked" } },
        },
      },
      "/v1/openapi.json": {
        get: {
          security: [],
          summary: "This OpenAPI document",
          responses: { "200": { description: "OpenAPI JSON" } },
        },
      },
    },
  };
}
