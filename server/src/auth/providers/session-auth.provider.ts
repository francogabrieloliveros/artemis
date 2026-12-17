import { Injectable } from "@nestjs/common";
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from "@nestjs/authentication";
import type { PublicUser } from "../../users/schemas/user.schema.js";
import { UsersRepository } from "../../users/users.repository.js";

@Injectable()
export class SessionAuth extends SessionCookieProvider<PublicUser> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async validate(session: SessionRecord): Promise<PublicUser | null> {
    const user = await this.usersRepository.findById(session.userId);
    if (!user) return null;

    const { password_hash: _, ...publicDetails } = user;
    return publicDetails;
  }
}
