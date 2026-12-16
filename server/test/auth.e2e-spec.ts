import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module.js";

describe("AuthController (e2e)", () => {
  let app: INestApplication;
  let accessToken: string;
  let refreshToken: string;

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
    it("creates user and returns user + snake_case tokens", () => {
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
          expect(res.body).toHaveProperty("access_token");
          expect(res.body).toHaveProperty("refresh_token");
          expect(res.body).toHaveProperty("expires_in");
          expect(typeof res.body.expires_in).toBe("number");
          accessToken = res.body.access_token;
          refreshToken = res.body.refresh_token;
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
    it("returns user + snake_case tokens for valid credentials", () => {
      return request(app.getHttpServer())
        .post("/auth/login")
        .send({ email: "e2e@test.com", password: "password123" })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("user");
          expect(res.body.user.username).toBe("e2euser");
          expect(res.body).toHaveProperty("access_token");
          expect(res.body).toHaveProperty("refresh_token");
          expect(res.body).toHaveProperty("expires_in");
          accessToken = res.body.access_token;
          refreshToken = res.body.refresh_token;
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
    it("returns user with valid access token", () => {
      return request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("id");
          expect(res.body).toHaveProperty("username", "e2euser");
          expect(res.body).toHaveProperty("email", "e2e@test.com");
          expect(res.body).not.toHaveProperty("password_hash");
        });
    });

    it("rejects without token", () => {
      return request(app.getHttpServer()).get("/auth/me").expect(401);
    });

    it("rejects with invalid token", () => {
      return request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", "Bearer invalid.token.here")
        .expect(401);
    });
  });

  describe("POST /auth/refresh", () => {
    it("returns new token pair (camelCase) and rotates refresh token", () => {
      const oldRefresh = refreshToken;
      return request(app.getHttpServer())
        .post("/auth/refresh")
        .send({ refreshToken: oldRefresh })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty("accessToken");
          expect(res.body).toHaveProperty("refreshToken");
          expect(res.body).toHaveProperty("expiresIn");
          expect(res.body.refreshToken).not.toBe(oldRefresh); // rotated
          accessToken = res.body.accessToken;
          refreshToken = res.body.refreshToken;
        });
    });

    it("rejects reused refresh token (rotation)", () => {
      return request(app.getHttpServer())
        .post("/auth/refresh")
        .send({ refreshToken: "old-reused-token" })
        .expect(401);
    });

    it("rejects missing refresh token", () => {
      return request(app.getHttpServer())
        .post("/auth/refresh")
        .send({})
        .expect(401);
    });
  });

  describe("POST /auth/logout", () => {
    it("revokes all user tokens", () => {
      return request(app.getHttpServer())
        .post("/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
    });

    it("access token still works until expiry (stateless)", () => {
      return request(app.getHttpServer())
        .get("/auth/me")
        .set("Authorization", `Bearer ${accessToken}`)
        .expect(200);
    });

    it("refresh token is now invalid", () => {
      return request(app.getHttpServer())
        .post("/auth/refresh")
        .send({ refreshToken })
        .expect(401);
    });
  });
});
