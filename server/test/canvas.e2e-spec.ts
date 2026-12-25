import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, StandardSchemaValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("CanvasController (e2e)", () => {
  let app: INestApplication;
  let ownerCookie: string;
  let otherCookie: string;
  let createdCode: string;
  let ownerUsername: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new StandardSchemaValidationPipe());
    await app.init();

    const ownerSignUp = await request(app.getHttpServer())
      .post("/auth/sign-up")
      .send({
        username: "canvasowner",
        email: "canvasowner@test.com",
        password: "password123",
      })
      .expect(201);

    ownerUsername = ownerSignUp.body.user.username;

    const ownerLogin = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "canvasowner@test.com", password: "password123" })
      .expect(200);

    ownerCookie = ownerLogin.headers["set-cookie"][0].split(";")[0];

    await request(app.getHttpServer())
      .post("/auth/sign-up")
      .send({
        username: "othercanvasuser",
        email: "othercanvas@test.com",
        password: "password123",
      })
      .expect(201);

    const otherLogin = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "othercanvas@test.com", password: "password123" })
      .expect(200);

    otherCookie = otherLogin.headers["set-cookie"][0].split(";")[0];
  });

  afterAll(async () => {
    await app.close();
  });

  describe("POST /canvas", () => {
    it("creates a canvas and returns 7-char code with defaults", () => {
      return request(app.getHttpServer())
        .post("/canvas")
        .set("Cookie", ownerCookie)
        .send({
          width: 1920,
          height: 1080,
          is_public: true,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("code");
          expect(res.body.code).toMatch(/^[A-Z0-9]{7}$/);
          expect(res.body).toHaveProperty("width", 1920);
          expect(res.body).toHaveProperty("height", 1080);
          expect(res.body).toHaveProperty("is_public", true);
          createdCode = res.body.code;
        });
    });
  });

  it("rejects missing required fields", () => {
    return request(app.getHttpServer())
      .post("/canvas")
      .set("Cookie", ownerCookie)
      .send({})
      .expect(400);
  });

  it("rejects without session", () => {
    return request(app.getHttpServer())
      .post("/canvas")
      .send({
        width: 800,
        height: 600,
        is_public: false,
      })
      .expect(401);
  });

  describe("GET /canvas/me", () => {
    it("returns the caller's canvases", () => {
      return request(app.getHttpServer())
        .get("/canvas/me")
        .set("Cookie", ownerCookie)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body[0]).toHaveProperty("code", createdCode);
        });
    });

    it("returns 401 without session", () => {
      return request(app.getHttpServer()).get("/canvas/me").expect(401);
    });
  });

  describe("GET /canvas/public", () => {
    it("returns public canvases metadata only with owner username", async () => {
      const res = await request(app.getHttpServer())
        .get("/canvas/public")
        .expect(200);

      const canvas = res.body.find((c: any) => c.code === createdCode);
      expect(canvas).toBeDefined();
      expect(canvas.username).toBe(ownerUsername);
    });

    it("hides private canvases from public listing", async () => {
      const privateRes = await request(app.getHttpServer())
        .post("/canvas")
        .set("Cookie", ownerCookie)
        .send({
          width: 200,
          height: 200,
          is_public: false,
        })
        .expect(201);

      const res = await request(app.getHttpServer())
        .get("/canvas/public")
        .set("Cookie", ownerCookie)
        .expect(200);

      const codes = res.body.map((c: any) => c.code);
      expect(codes).not.toContain(privateRes.body.code);
    });
  });

  describe("GET /canvas/:code", () => {
    it("returns canvas for logged-in user", () => {
      return request(app.getHttpServer())
        .get(`/canvas/${createdCode}`)
        .set("Cookie", ownerCookie)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("code", createdCode);
          expect(res.body).toHaveProperty("width", 1920);
          expect(res.body).toHaveProperty("height", 1080);
        });
    });

    it("returns 401 for unauthenticated guest", () => {
      return request(app.getHttpServer())
        .get(`/canvas/${createdCode}`)
        .expect(401);
    });
  });

  describe("PATCH /canvas/:code", () => {
    it("rejects unauthorized patch with 401", () => {
      return request(app.getHttpServer())
        .patch(`/canvas/${createdCode}`)
        .send({ width: 1280, is_public: false })
        .expect(401);
    });

    it("allows owner to update canvas settings", () => {
      return request(app.getHttpServer())
        .patch(`/canvas/${createdCode}`)
        .set("Cookie", ownerCookie)
        .send({ width: 1280, is_public: false })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("width", 1280);
          expect(res.body).toHaveProperty("is_public", false);
        });
    });

    it("rejects other to update owner's settings", () => {
      return request(app.getHttpServer())
        .patch(`/canvas/${createdCode}`)
        .set("Cookie", otherCookie)
        .send({ width: 1280, is_public: false })
        .expect(403);
    });

    it("rejects unknown code with 404", () => {
      return request(app.getHttpServer())
        .patch("/canvas/INVALID")
        .set("Cookie", ownerCookie)
        .send({ width: 100 })
        .expect(404);
    });
  });

  describe("undo and redo", () => {
    it("lets only the author undo and restore a stroke", async () => {
      const server = app.getHttpServer();
      const canvas = await request(server)
        .post("/canvas")
        .set("Cookie", ownerCookie)
        .send({ width: 800, height: 600, is_public: false })
        .expect(201);
      const url = `/canvas/${canvas.body.code}/strokes`;

      const created = await request(server)
        .post(url)
        .set("Cookie", otherCookie)
        .send([{ points: [{ x: 1, y: 1 }], color: "#000000", brush_width: 5 }])
        .expect(201);
      const id = created.body[0].id;

      const count = async () =>
        (await request(server).get(url).set("Cookie", ownerCookie).expect(200))
          .body.length;

      await request(server).delete(`${url}/${id}`).expect(401);
      await request(server)
        .delete(`${url}/${id}`)
        .set("Cookie", ownerCookie)
        .expect(403);
      expect(await count()).toBe(1);

      await request(server)
        .delete(`${url}/${id}`)
        .set("Cookie", otherCookie)
        .expect(204);
      expect(await count()).toBe(0);

      await request(server)
        .post(`${url}/${id}/restore`)
        .set("Cookie", ownerCookie)
        .expect(403);
      await request(server)
        .post(`${url}/${id}/restore`)
        .set("Cookie", otherCookie)
        .expect(204);
      expect(await count()).toBe(1);

      await request(server)
        .delete(`${url}/abc`)
        .set("Cookie", otherCookie)
        .expect(400);
      await request(server)
        .delete(`${url}/${crypto.randomUUID()}`)
        .set("Cookie", otherCookie)
        .expect(404);
    });
  });

  describe("DELETE /canvas/:code", () => {
    it("rejects unauthorized delete with 401", () => {
      return request(app.getHttpServer())
        .delete(`/canvas/${createdCode}`)
        .expect(401);
    });

    it("rejects non-owner delete with 403", () => {
      return request(app.getHttpServer())
        .delete(`/canvas/${createdCode}`)
        .set("Cookie", otherCookie)
        .expect(403);
    });

    it("returns 404 for unknown code", () => {
      return request(app.getHttpServer())
        .delete("/canvas/INVALID")
        .set("Cookie", ownerCookie)
        .expect(404);
    });

    it("allows owner to delete canvas", () => {
      return request(app.getHttpServer())
        .delete(`/canvas/${createdCode}`)
        .set("Cookie", ownerCookie)
        .expect(204);
    });

    it("canvas no longer appears in user's canvas list after deletion", () => {
      return request(app.getHttpServer())
        .get("/canvas/me")
        .set("Cookie", ownerCookie)
        .expect(200)
        .expect((res) => {
          const codes = res.body.map((c: any) => c.code);
          expect(codes).not.toContain(createdCode);
        });
    });
  });
});
