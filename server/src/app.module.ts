import { Module } from "@nestjs/common";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { envSchema } from "./env.validation.js";
import { AuthModule } from "./auth/auth.module.js";
import { UsersModule } from "./users/users.module.js";
import { AuthenticationModule } from "@nestjs/authentication";

@Module({
  imports: [
    ConfigModule.forRoot({ validationSchema: envSchema }),
    AuthenticationModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        accessToken: {
          key: configService.getOrThrow("JWT_SECRET"),
          ttl: "15m",
        },
        refreshToken: {
          ttl: "7d",
        },
        allowInMemoryStorage: true,
      }),
    }),
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
