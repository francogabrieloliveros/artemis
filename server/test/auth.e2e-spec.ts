import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("AuthController (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("POST /auth/sign-up", () => {
    it("creates user and returns user", () => {
      return request(app.getHttpServer())
        .post("/auth/sign-up")
        .send({
          username: "e2euser",
          email: "e2e@test.com",
          password: "password123",
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty("user");
          expect(res.body.user).toHaveProperty("id");
          expect(res.body.user).toHaveProperty("username", "e2euser");
          expect(res.body.user).toHaveProperty("email", "e2e@test.com");
          expect(res.body.user).not.toHaveProperty("password_hash");
        });
    });

    it("rejects duplicate email", () => {
      return request(app.getHttpServer())
        .post("/auth/sign-up")
        .send({
          username: "another",
          email: "e2e@test.com",
          password: "password123",
        })
        .expect(409);
    });

    it("rejects duplicate username (case-insensitive)", () => {
      return request(app.getHttpServer())
        .post("/auth/sign-up")
        .send({
          username: "E2EUSER",
          email: "other@test.com",
          password: "password123",
        })
        .expect(409);
    });
  });

  describe("POST /auth/login", () => {
    it("returns user for valid credentials", () => {
      return request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "e2e@test.com", password: "password123" })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("user");
          expect(res.body.user.username).toBe("e2euser");
        });
    });

    it("rejects wrong password", () => {
      return request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "e2e@test.com", password: "wrong" })
        .expect(401);
    });

    it("rejects unknown email", () => {
      return request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "nonexistent@test.com", password: "password123" })
        .expect(401);
    });
  });

  describe("GET /auth/me", () => {
    it("returns user with valid session", async () => {
      const loginRes = await request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "e2e@test.com", password: "password123" })
        .expect(200);
      const cookie = loginRes.headers["set-cookie"][0].split(";")[0];

      return request(app.getHttpServer())
        .get("/auth/me")
        .set("Cookie", cookie)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body).toHaveProperty("username", "e2euser");
          expect(res.body).toHaveProperty("email", "e2e@test.com");
          expect(res.body).not.toHaveProperty("password_hash");
        });
    });

    it("rejects without session", () => {
      return request(app.getHttpServer()).get("/auth/me").expect(401);
    });
  });

  describe("GET /auth/oidc/google/login", () => {
    it("redirects to Google and sets the __Host-oidc_tx cookie", async () => {
      const res = await request(app.getHttpServer())
        .get("/auth/oidc/google/login?redirectTo=/canvas")
        .expect(302);

      expect(res.headers.location).toContain("accounts.google.com");
      expect(res.headers["set-cookie"][0]).toContain("__Host-oidc_tx=");
    });
  });
});
