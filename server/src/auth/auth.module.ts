import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { UsersModule } from "../users/users.module.js";
import { SessionAuth } from "./providers/session-auth.provider.js";

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [SessionAuth, AuthService],
})
export class AuthModule {}
