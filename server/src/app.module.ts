import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { envSchema } from "./env.validation.js";
import { AuthModule } from "./auth/auth.module.js";
import { UsersModule } from "./users/users.module.js";
import { CanvasModule } from "./canvas/canvas.module.js";
import { AuthenticationModule, google } from "@nestjs/authentication";
import { DrizzleModule } from "@nestjs/drizzle";
import { drizzle } from "drizzle-orm/node-postgres";
import { relations } from "./db/relations.js";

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
    DrizzleModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: config.getOrThrow<string>("DATABASE_URL"),
        drizzle,
        relations,
      }),
    }),
    AuthModule,
    UsersModule,
    CanvasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
