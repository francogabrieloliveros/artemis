import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { envSchema } from "./env.validation.js";
import { AuthModule } from "./auth/auth.module.js";
import { UsersModule } from "./users/users.module.js";
import { CanvasModule } from "./canvas/canvas.module.js";
import { AuthenticationModule, google } from "@nestjs/authentication";
import { DbModule } from "./db/db.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({ validationSchema: envSchema, isGlobal: true }),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        allowInMemoryStorage: true,
        session: {
          absoluteTtl: "14d",
          idleTtl: "3d",
          trustedOrigins: [config.getOrThrow<string>("CLIENT_URL")],
        },
        oidc: {
          callbackUrl: `${config.getOrThrow<string>("APP_URL")}/auth/oidc/:provider/callback`,
          providers: {
            google: google({
              clientId: config.getOrThrow<string>("GOOGLE_CLIENT_ID"),
              clientSecret: config.getOrThrow<string>("GOOGLE_CLIENT_SECRET"),
            }),
          },
        },
      }),
    }),
    AuthModule,
    UsersModule,
    CanvasModule,
    DbModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
