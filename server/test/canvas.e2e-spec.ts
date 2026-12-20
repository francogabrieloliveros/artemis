import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, StandardSchemaValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("CanvasController (e2e)", () => {
  let app: INestApplication;
  let ownerCookie: string;
  let ownerId: string;
  let otherCookie: string;
  let otherId: string;
  let createdCode: string;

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

    ownerId = ownerSignUp.body.user.id;

    const ownerLogin = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "canvasowner@test.com", password: "password123" })
      .expect(200);

    ownerCookie = ownerLogin.headers["set-cookie"][0].split(";")[0];

    const otherSignUp = await request(app.getHttpServer())
      .post("/auth/sign-up")
      .send({
        username: "othercanvasuser",
        email: "othercanvas@test.com",
        password: "password123",
      })
      .expect(201);

    otherId = otherSignUp.body.user.id;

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
          owner_id: ownerId,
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

    it("reject canvas creation with another person's id", () => {
      return request(app.getHttpServer())
        .post("/canvas")
        .set("Cookie", ownerCookie)
        .send({
          owner_id: otherId,
          width: 1920,
          height: 1080,
          is_public: true,
        })
        .expect(403);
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
        owner_id: ownerId,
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
    it("returns public canvases metadata only", () => {
      return request(app.getHttpServer())
        .get("/canvas/public")
        .set("Cookie", ownerCookie)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          const canvas = res.body[1];
          expect(canvas).toHaveProperty("code");
          expect(canvas).toHaveProperty("username", "canvasowner");
          expect(canvas).toHaveProperty("width");
          expect(canvas).toHaveProperty("height");
          expect(canvas).not.toHaveProperty("strokes");
        });
    });

    it("hides private canvases from public listing", async () => {
      const privateRes = await request(app.getHttpServer())
        .post("/canvas")
        .set("Cookie", ownerCookie)
        .send({
          owner_id: ownerId,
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
    it("allows owner to update canvas settings", () => {
      return request(app.getHttpServer())
        .patch(`/canvas/${createdCode}`)
        .set("Cookie", ownerCookie)
        .send({ requester_id: ownerId, width: 1280, is_public: false })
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
        .send({ requester_id: ownerId, width: 1280, is_public: false })
        .expect(403);
    });
  });

  it("rejects non-owner update with 403", () => {
    return request(app.getHttpServer())
      .patch(`/canvas/${createdCode}`)
      .set("Cookie", otherCookie)
      .send({ requester_id: otherId, width: 100 })
      .expect(403);
  });

  it("rejects unknown code with 404", () => {
    return request(app.getHttpServer())
      .patch("/canvas/INVALID")
      .set("Cookie", ownerCookie)
      .send({ requester_id: ownerId, width: 100 })
      .expect(404);
  });

  describe("DELETE /canvas/:code", () => {
    it("rejects non-owner delete with 403", () => {
      return request(app.getHttpServer())
        .delete(`/canvas/${createdCode}`)
        .set("Cookie", otherCookie)
        .send({ requester_id: otherId })
        .expect(403);
    });

    it("returns 404 for unknown code", () => {
      return request(app.getHttpServer())
        .delete("/canvas/INVALID")
        .set("Cookie", ownerCookie)
        .send({ requester_id: ownerId })
        .expect(404);
    });

    it("allows owner to delete canvas", () => {
      return request(app.getHttpServer())
        .delete(`/canvas/${createdCode}`)
        .set("Cookie", ownerCookie)
        .send({ requester_id: ownerId })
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
