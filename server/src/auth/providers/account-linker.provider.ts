import { Injectable } from "@nestjs/common";
import {
  AuthenticationRegistry,
  OidcAccountResolver,
  type OAuthTokens,
  type OidcProfile,
  type OidcResolveContext,
} from "@nestjs/authentication";
import { UsersRepository } from "../../users/users.repository.js";

@Injectable()
export class AccountLinker extends OidcAccountResolver {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler("oidc", this);
  }

  private async generateUsername(profile: OidcProfile): Promise<string> {
    const firstName = profile.name?.trim().split(/\s+/)[0];
    const raw = firstName || profile.email?.split("@")[0] || "user";

    let base = raw
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 20);

    if (base.length < 3) {
      base = base.padEnd(3, "_");
    }

    let candidate = base;
    let counter = 2;
    while (await this.usersRepository.findByUsername(candidate)) {
      const suffix = `_${counter++}`;
      candidate = base.slice(0, 20 - suffix.length) + suffix;
    }

    return candidate;
  }

  async resolveUser(
    profile: OidcProfile,
    _tokens: OAuthTokens,
    _ctx: OidcResolveContext,
  ) {
    const linked = await this.usersRepository.findByIdentity(
      profile.provider,
      profile.subject,
    );
    if (linked) return linked;

    if (!profile.email || !profile.emailVerified) return null;
    let user = await this.usersRepository.findByEmail(profile.email);
    if (!user) {
      const username = await this.generateUsername(profile);
      user = await this.usersRepository.create({
        username,
        email: profile.email,
        password_hash: null,
      });
    }

    return this.usersRepository.linkIdentity(
      user.id,
      profile.provider,
      profile.subject,
    );
  }
}
