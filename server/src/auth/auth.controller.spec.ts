import { Test, TestingModule } from "@nestjs/testing";
import { UnauthorizedException } from "@nestjs/common";
import { SignInService } from "@nestjs/authentication";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { type User } from "../users/schemas/user.schema.js";

describe("AuthController", () => {
  let controller: AuthController;
  let authService: Partial<AuthService>;
  let signInService: {
    signIn: ReturnType<typeof vi.fn>;
    signOut: ReturnType<typeof vi.fn>;
  };

  const mockUser: User = {
    id: "550e8400-e29b-41d4-a716-446655440001",
    username: "coco",
    email: "coco@gmail.com",
    password_hash: "hashed",
  };

  beforeEach(async () => {
    authService = {
      register: vi.fn().mockResolvedValue(mockUser),
      validate: vi.fn().mockResolvedValue(mockUser),
    };

    signInService = {
      signIn: vi
        .fn()
        .mockResolvedValue({ session: { id: "session-id", mfa: "none" } }),
      signOut: vi.fn().mockResolvedValue(true),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: SignInService, useValue: signInService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe("signup", () => {
    it("returns user without tokens on success", async () => {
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
      expect(result).toEqual({ user: mockUser });
    });
  });

  describe("login", () => {
    it("returns user without tokens for valid credentials", async () => {
      const result = await controller.login({
        email: "coco@gmail.com",
        password: "password123",
      });

      expect(authService.validate).toHaveBeenCalledWith(
        "coco@gmail.com",
        "password123",
      );
      expect(result).toEqual({ user: mockUser });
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
    it("revokes session and returns void", async () => {
      const result = await controller.logout();

      expect(result).toBeUndefined();
    });
  });

  describe("me", () => {
    it("returns current user", async () => {
      const { password_hash: _, ...pubMockUser } = mockUser;
      const result = await controller.me(pubMockUser);

      expect(result).toEqual(pubMockUser);
    });
  });
});
