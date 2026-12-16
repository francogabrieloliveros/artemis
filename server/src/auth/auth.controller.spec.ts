import { Test, TestingModule } from "@nestjs/testing";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { TokenService } from "@nestjs/authentication";
import { UnauthorizedException } from "@nestjs/common";
import { type User } from "../users/schemas/user.schema.js";

describe("AuthController", () => {
  let controller: AuthController;
  let authService: Partial<AuthService>;
  let tokenService: Partial<TokenService>;

  const mockUser: User = {
    id: "550e8400-e29b-41d4-a716-446655440001",
    username: "coco",
    email: "coco@gmail.com",
    password_hash: "hashed",
  };

  const mockTokenPair = {
    accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    refreshToken: "opaque-refresh-token",
    expiresIn: 900,
  };

  beforeEach(async () => {
    authService = {
      register: vi.fn().mockResolvedValue(mockUser),
      validate: vi.fn().mockResolvedValue(mockUser),
    };
    tokenService = {
      issue: vi.fn().mockResolvedValue(mockTokenPair),
      refresh: vi.fn().mockResolvedValue(mockTokenPair),
      revokeAll: vi.fn().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: TokenService, useValue: tokenService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe("signup", () => {
    it("returns user + snake_case tokens on success", async () => {
      const result = await controller.signup({
        username: "newuser",
        email: "new@test.com",
        password: "password123",
      });

      expect(authService.register).toHaveBeenCalledWith(
        "newuser",
        "new@test.com",
        "password123",
      );
      expect(tokenService.issue).toHaveBeenCalledWith(mockUser.id, {
        method: "password",
        claims: { amr: ["pwd"] },
      });
      expect(result).toEqual({
        user: mockUser,
        access_token: mockTokenPair.accessToken,
        refresh_token: mockTokenPair.refreshToken,
        expires_in: mockTokenPair.expiresIn,
      });
    });
  });

  describe("login", () => {
    it("returns user + snake_case tokens on valid credentials", async () => {
      const result = await controller.login({
        email: "coco@gmail.com",
        password: "password123",
      });

      expect(authService.validate).toHaveBeenCalledWith(
        "coco@gmail.com",
        "password123",
      );
      expect(tokenService.issue).toHaveBeenCalled();
      expect(result).toEqual({
        user: mockUser,
        access_token: mockTokenPair.accessToken,
        refresh_token: mockTokenPair.refreshToken,
        expires_in: mockTokenPair.expiresIn,
      });
    });

    it("throws 401 on invalid credentials", async () => {
      (authService.validate as any).mockResolvedValue(null);

      await expect(
        controller.login({
          email: "wrong@test.com",
          password: "wrong",
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe("logout", () => {
    it("revokes all user tokens, returns void", async () => {
      const result = await controller.logout(mockUser);

      expect(tokenService.revokeAll).toHaveBeenCalledWith(mockUser.id);
      expect(result).toBeUndefined();
    });
  });

  describe("refresh", () => {
    it("returns new token pair (camelCase from TokenService)", async () => {
      const result = await controller.refresh({
        refreshToken: "valid-refresh-token",
      });

      expect(tokenService.refresh).toHaveBeenCalledWith("valid-refresh-token");
      expect(result).toEqual(mockTokenPair);
    });
  });

  describe("me", () => {
    it("returns current user", async () => {
      const result = await controller.me(mockUser);
      const { password_hash: _, ...pubMockUser } = mockUser;

      expect(result).toEqual(pubMockUser);
    });
  });
});
