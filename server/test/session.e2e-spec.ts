import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("Session (e2e)", () => {
  let app: INestApplication;
  let cookie: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Create a user
    await request(app.getHttpServer())
      .post("/auth/sign-up")
      .send({
        username: "sessionuser",
        email: "session@test.com",
        password: "password123",
      })
      .expect(201);

    // Login and capture the session cookie
    const loginRes = await request(app.getHttpServer())
      .post("/auth/login")
      .send({ email: "session@test.com", password: "password123" })
      .expect(200);
    cookie = loginRes.headers["set-cookie"][0].split(";")[0];
  });

  afterAll(async () => {
    await app.close();
  });

  it("allows /auth/me with valid session cookie", () => {
    return request(app.getHttpServer())
      .get("/auth/me")
      .set("Cookie", cookie)
      .expect(200)
      .expect((res) => {
        expect(res.body).toHaveProperty("id");
        expect(res.body).toHaveProperty("username", "sessionuser");
        expect(res.body).toHaveProperty("email", "session@test.com");
        expect(res.body).not.toHaveProperty("password_hash");
      });
  });

  it("rejects /auth/me without session", () => {
    return request(app.getHttpServer()).get("/auth/me").expect(401);
  });

  it("session persists across multiple requests", async () => {
    await request(app.getHttpServer())
      .get("/auth/me")
      .set("Cookie", cookie)
      .expect(200);
    await request(app.getHttpServer())
      .get("/auth/me")
      .set("Cookie", cookie)
      .expect(200);
    await request(app.getHttpServer())
      .get("/auth/me")
      .set("Cookie", cookie)
      .expect(200);
  });

  it("logout invalidates the session", async () => {
    await request(app.getHttpServer())
      .post("/auth/logout")
      .set("Cookie", cookie)
      .expect(204);

    await request(app.getHttpServer())
      .get("/auth/me")
      .set("Cookie", cookie)
      .expect(401);
  });
});
