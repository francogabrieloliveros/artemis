import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { UsersModule } from "../users/users.module.js";
import { RefreshTokenStorageProvider } from "./providers/refresh-token-storage.provider.js";
import { JwtAuth } from "./providers/jwt-auth.provider.js";

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [AuthService, JwtAuth, RefreshTokenStorageProvider],
  exports: [AuthService],
})
export class AuthModule {}
