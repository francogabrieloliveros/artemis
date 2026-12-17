import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ConfigModule } from "@nestjs/config";
import { envSchema } from "./env.validation.js";
import { AuthModule } from "./auth/auth.module.js";
import { UsersModule } from "./users/users.module.js";
import { AuthenticationModule } from "@nestjs/authentication";

@Module({
  imports: [
    ConfigModule.forRoot({ validationSchema: envSchema }),
    AuthenticationModule.forRootAsync({
      useFactory: () => ({
        session: {
          absoluteTtl: "14d",
          idleTtl: "3d",
          trustedOrigins: ["http://localhost:3001"],
        },
      }),
    }),
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
