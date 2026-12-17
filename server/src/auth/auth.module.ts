import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { UsersModule } from "../users/users.module.js";
import { SessionAuth } from "./providers/session-auth.provider.js";
import { OidcController } from "./oidc.controller.js";
import { AccountLinker } from "./providers/account-linker.provider.js";

@Module({
  imports: [UsersModule],
  controllers: [AuthController, OidcController],
  providers: [SessionAuth, AuthService, AccountLinker],
})
export class AuthModule {}
