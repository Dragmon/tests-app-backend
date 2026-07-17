import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../server";

const app = createApp();

describe("GET /api/examenes/generar - validaciones", () => {
  it("responde 400 si falta id_nivel", async () => {
    const res = await request(app).get("/api/examenes/generar").query({
      id_tema: 1,
      num_preguntas: 5,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
    expect(res.body.error).toContain("id_nivel");
  });

  it("responde 400 si num_preguntas es 0", async () => {
    const res = await request(app).get("/api/examenes/generar").query({
      id_tema: 1,
      id_nivel: 1,
      num_preguntas: 0,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
    expect(res.body.error).toContain("num_preguntas");
  });

  it("responde 400 si num_preguntas no es numérico", async () => {
    const res = await request(app).get("/api/examenes/generar").query({
      id_tema: 1,
      id_nivel: 1,
      num_preguntas: "abc",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
    expect(res.body.error).toContain("num_preguntas");
  });

  it("responde 400 si num_preguntas excede el máximo permitido", async () => {
    const res = await request(app).get("/api/examenes/generar").query({
      id_tema: 1,
      id_nivel: 1,
      num_preguntas: 51,
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain("50");
  });
});

describe("GET /health", () => {
  it("responde 200 con status ok", async () => {
    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });
});
