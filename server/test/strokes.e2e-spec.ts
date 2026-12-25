import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, StandardSchemaValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("StrokesController (e2e)", () => {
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
        username: "strokeowner",
        email: "strokeowner@test.com",
        password: "password123",
      })
      .expect(201);
    ownerId = ownerSignUp.body.user.id;

    const ownerLogin = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "strokeowner@test.com", password: "password123" })
      .expect(200);
    ownerCookie = ownerLogin.headers["set-cookie"][0].split(";")[0];

    await request(app.getHttpServer())
      .post("/auth/sign-up")
      .send({
        username: "otherstroke",
        email: "otherstroke@test.com",
        password: "password123",
      })
      .expect(201);
    ownerId = ownerSignUp.body.user.id;

    const otherLogin = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "otherstroke@test.com", password: "password123" })
      .expect(200);
    otherCookie = otherLogin.headers["set-cookie"][0].split(";")[0];
    otherId = otherLogin.body.user.id;

    const createCanvas = await request(app.getHttpServer())
      .post("/canvas")
      .set("Cookie", ownerCookie)
      .send({ width: 1920, height: 1080, is_public: false })
      .expect(201);
    createdCode = createCanvas.body.code;
  });

  afterAll(async () => {
    await app.close();
  });

  describe("POST /canvas/:code/strokes", () => {
    it("creates strokes and returns them with same points/color/width", () => {
      const strokes = [
        {
          points: [
            { x: 10, y: 20 },
            { x: 30, y: 40 },
          ],
          color: "#ff0000",
          brush_width: 5,
          erase: false,
        },
        {
          points: [{ x: 50, y: 60 }],
          color: "#00ff00",
          brush_width: 10,
          erase: true,
        },
      ];
      return request(app.getHttpServer())
        .post(`/canvas/${createdCode}/strokes`)
        .set("Cookie", ownerCookie)
        .send(strokes)
        .expect(201)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBe(2);
          expect(res.body[0]).toMatchObject({
            points: strokes[0].points,
            color: strokes[0].color,
            brush_width: strokes[0].brush_width,
            erase: false,
          });
          expect(res.body[1]).toMatchObject({
            points: strokes[1].points,
            color: strokes[1].color,
            brush_width: strokes[1].brush_width,
            erase: true,
          });
          expect(res.body[0]).toHaveProperty("id");
          expect(res.body[0]).toHaveProperty("author_id", ownerId);
          expect(res.body[0]).toHaveProperty("canvas_id");
          expect(res.body[0]).toHaveProperty("created_at");
        });
    });

    it("creates strokes and returns the proper author id", () => {
      const strokes = [
        {
          points: [
            { x: 10, y: 20 },
            { x: 30, y: 40 },
          ],
          color: "#ff0000",
          brush_width: 5,
          erase: false,
        },
        {
          points: [{ x: 50, y: 60 }],
          color: "#00ff00",
          brush_width: 10,
          erase: true,
        },
      ];
      return request(app.getHttpServer())
        .post(`/canvas/${createdCode}/strokes`)
        .set("Cookie", otherCookie)
        .send(strokes)
        .expect(201)
        .expect((res) => {
          expect(res.body[0].author_id).toEqual(otherId);
        });
    });

    it("rejects empty points array", () => {
      return request(app.getHttpServer())
        .post(`/canvas/${createdCode}/strokes`)
        .set("Cookie", ownerCookie)
        .send([{ points: [], color: "#ff0000", brush_width: 5 }])
        .expect(400);
    });

    it("rejects brush_width below 1", () => {
      return request(app.getHttpServer())
        .post(`/canvas/${createdCode}/strokes`)
        .set("Cookie", ownerCookie)
        .send([{ points: [{ x: 1, y: 1 }], color: "#ff0000", brush_width: 0 }])
        .expect(400);
    });

    it("rejects brush_width above 300", () => {
      return request(app.getHttpServer())
        .post(`/canvas/${createdCode}/strokes`)
        .set("Cookie", ownerCookie)
        .send([
          { points: [{ x: 1, y: 1 }], color: "#ff0000", brush_width: 301 },
        ])
        .expect(400);
    });

    it("rejects without session", () => {
      return request(app.getHttpServer())
        .post(`/canvas/${createdCode}/strokes`)
        .send([{ points: [{ x: 1, y: 1 }], color: "#ff0000", brush_width: 5 }])
        .expect(401);
    });

    it("returns 404 for unknown canvas code", () => {
      return request(app.getHttpServer())
        .post("/canvas/INVALID/strokes")
        .set("Cookie", ownerCookie)
        .send([{ points: [{ x: 1, y: 1 }], color: "#ff0000", brush_width: 5 }])
        .expect(404);
    });
  });

  describe("GET /canvas/:code/strokes", () => {
    it("returns strokes for the canvas", () => {
      return request(app.getHttpServer())
        .get(`/canvas/${createdCode}/strokes`)
        .set("Cookie", ownerCookie)
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body[0]).toHaveProperty("author_id", ownerId);
          expect(res.body[0]).toHaveProperty("points");
          expect(res.body[0]).toHaveProperty("color");
          expect(res.body[0]).toHaveProperty("brush_width");
        });
    });

    it("allows non-author to read strokes (access model)", () => {
      return request(app.getHttpServer())
        .get(`/canvas/${createdCode}/strokes`)
        .set("Cookie", otherCookie)
        .expect(200);
    });

    it("rejects without session", () => {
      return request(app.getHttpServer())
        .get(`/canvas/${createdCode}/strokes`)
        .expect(401);
    });

    it("returns 404 for unknown canvas code", () => {
      return request(app.getHttpServer())
        .get("/canvas/INVALID/strokes")
        .set("Cookie", ownerCookie)
        .expect(404);
    });
  });

  describe("canvas delete cascades to strokes", () => {
    it("deleting the canvas makes its strokes unavailable", async () => {
      await request(app.getHttpServer())
        .delete(`/canvas/${createdCode}`)
        .set("Cookie", ownerCookie)
        .expect(204);

      await request(app.getHttpServer())
        .get(`/canvas/${createdCode}/strokes`)
        .set("Cookie", ownerCookie)
        .expect(404);
    });
  });

  describe("stroke replay order", () => {
    it("returns a batch of strokes in the order it was sent", async () => {
      const canvas = await request(app.getHttpServer())
        .post("/canvas")
        .set("Cookie", ownerCookie)
        .send({ width: 800, height: 600, is_public: false })
        .expect(201);
      const url = `/canvas/${canvas.body.code}/strokes`;

      const colors = ["#111111", "#222222", "#333333", "#444444", "#555555"];

      await request(app.getHttpServer())
        .post(url)
        .set("Cookie", ownerCookie)
        .send(
          colors.map((color) => ({
            points: [{ x: 1, y: 1 }],
            color,
            brush_width: 5,
            erase: false,
          })),
        )
        .expect(201);

      const res = await request(app.getHttpServer())
        .get(url)
        .set("Cookie", ownerCookie)
        .expect(200);

      expect(res.body.map((s: any) => s.color)).toEqual(colors);
    });

    it("keeps the client's id and ignores a repeat", async () => {
      const id = crypto.randomUUID();
      const body = [
        {
          id,
          points: [{ x: 1, y: 1 }],
          color: "#abcdef",
          brush_width: 5,
          erase: false,
        },
      ];
      const send = () =>
        request(app.getHttpServer())
          .post(`/canvas/${createdCode}/strokes`)
          .set("Cookie", ownerCookie)
          .send(body)
          .expect(201);

      const first = await send();
      expect(first.body[0].id).toBe(id);

      const second = await send();
      expect(second.body).toEqual([]);
    });
  });
});
