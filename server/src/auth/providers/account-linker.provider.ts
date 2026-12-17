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
      const username = profile.email.split("@")[0];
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
