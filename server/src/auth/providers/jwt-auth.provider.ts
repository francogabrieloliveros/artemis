import { Injectable } from "@nestjs/common";
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from "@nestjs/authentication";
import { type User } from "../../users/schemas/user.schema.js";
import { UsersRepository } from "../../users/users.repository.js";

@Injectable()
export class JwtAuth extends JwtBearerProvider<User> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this, { order: 1 });
  }

  validate({ sub }: JwtClaims) {
    return sub ? this.usersRepository.findById(sub) : null;
  }
}
