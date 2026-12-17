import { Test, TestingModule } from "@nestjs/testing";
import {
  AuthenticationRegistry,
  type OAuthTokens,
  type OidcProfile,
  type OidcResolveContext,
} from "@nestjs/authentication";
import { AccountLinker } from "./account-linker.provider.js";
import { UsersRepository } from "../../users/users.repository.js";

describe("AccountLinker", () => {
  let linker: AccountLinker;
  let usersRepo: UsersRepository;

  const mockTokens = {} as OAuthTokens;
  const mockCtx = {} as OidcResolveContext;

  const makeProfile = (overrides: Partial<OidcProfile> = {}): OidcProfile => ({
    provider: "google",
    subject: "google-sub-123",
    email: "ada@example.com",
    emailVerified: true,
    name: "Ada Lovelace",
    claims: {},
    ...overrides,
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AccountLinker,
        UsersRepository,
        {
          provide: AuthenticationRegistry,
          useValue: { registerHandler: vi.fn() },
        },
      ],
    }).compile();

    linker = module.get(AccountLinker);
    usersRepo = module.get(UsersRepository);
  });

  it("links Google to an existing password account when email is verified", async () => {
    const existing = await usersRepo.create({
      username: "ada_existing",
      email: "ada@example.com",
      password_hash: "hashed-password",
    });

    const result = await linker.resolveUser(
      makeProfile({
        subject: "sub-verified-1",
        email: "ada@example.com",
        emailVerified: true,
      }),
      mockTokens,
      mockCtx,
    );

    expect(result?.id).toBe(existing.id);
    expect(result?.username).toBe("ada_existing");

    // Verify it was actually linked by (provider, subject)
    const linked = await usersRepo.findByIdentity("google", "sub-verified-1");
    expect(linked?.id).toBe(existing.id);
  });

  it("rejects and does NOT link when Google email is unverified", async () => {
    await usersRepo.create({
      username: "ada_existing",
      email: "ada@example.com",
      password_hash: "hashed-password",
    });

    const result = await linker.resolveUser(
      makeProfile({
        subject: "sub-unverified-1",
        email: "ada@example.com",
        emailVerified: false,
      }),
      mockTokens,
      mockCtx,
    );

    expect(result).toBeNull();
    expect(
      await usersRepo.findByIdentity("google", "sub-unverified-1"),
    ).toBeNull();
  });

  it("creates a new OAuth-only user using only the first name", async () => {
    const result = await linker.resolveUser(
      makeProfile({
        subject: "sub-new-1",
        email: "franco@example.com",
        name: "Franco Gabriel Oliveros",
      }),
      mockTokens,
      mockCtx,
    );

    expect(result?.username).toBe("franco");
    expect(result?.email).toBe("franco@example.com");
  });

  it("handles first-name username collisions with a numeric suffix", async () => {
    await usersRepo.create({
      username: "franco",
      email: "first.franco@example.com",
    });

    const result = await linker.resolveUser(
      makeProfile({
        subject: "sub-new-2",
        email: "second.franco@example.com",
        name: "Franco Oliveros",
      }),
      mockTokens,
      mockCtx,
    );

    expect(result?.username).toBe("franco_2");
  });

  it("returns the linked user on repeat sign-in without creating a duplicate", async () => {
    const first = await linker.resolveUser(
      makeProfile({ subject: "sub-repeat-1", email: "ada@example.com" }),
      mockTokens,
      mockCtx,
    );
    const second = await linker.resolveUser(
      makeProfile({ subject: "sub-repeat-1", email: "changed@example.com" }),
      mockTokens,
      mockCtx,
    );

    expect(second?.id).toBe(first?.id);
  });
});
