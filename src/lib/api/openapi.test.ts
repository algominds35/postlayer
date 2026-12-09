import { describe, expect, it } from "vitest";
import { buildOpenApiDocument } from "./openapi";

describe("openapi", () => {
  it("documents core /v1 paths", () => {
    const doc = buildOpenApiDocument();
    expect(doc.openapi).toBe("3.1.0");
    expect(doc.paths["/v1/posts"]).toBeTruthy();
    expect(doc.paths["/v1/accounts"]).toBeTruthy();
    expect(doc.paths["/v1/webhooks"]).toBeTruthy();
    expect(doc.paths["/v1/analytics"]).toBeTruthy();
  });
});
