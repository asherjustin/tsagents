import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { buildServer } from "../src/server.js";

const app = buildServer();

beforeAll(async () => {
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

describe("HTTP server", () => {
  it("reports health", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok" });
  });

  it("lists agents", async () => {
    const response = await app.inject({ method: "GET", url: "/agents" });
    expect(response.statusCode).toBe(200);
    const ids = (response.json() as { id: string }[]).map((a) => a.id);
    expect(ids).toContain("echo");
    expect(ids).toContain("calculator");
  });

  it("runs the calculator agent", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/agents/calculator/run",
      payload: { input: "2 * (3 + 4)" },
    });
    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ agent: "calculator", output: "14" });
  });

  it("returns 404 for unknown agents", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/agents/nope/run",
      payload: { input: "hi" },
    });
    expect(response.statusCode).toBe(404);
  });

  it("returns 400 when input is missing", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/agents/echo/run",
      payload: {},
    });
    expect(response.statusCode).toBe(400);
  });

  it("returns 422 for invalid agent input", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/agents/calculator/run",
      payload: { input: "1 / 0" },
    });
    expect(response.statusCode).toBe(422);
  });
});
