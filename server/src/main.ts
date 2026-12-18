import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { StandardSchemaValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor.js";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter.js";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: [app.get(ConfigService).getOrThrow<string>("CLIENT_URL")],
    credentials: true,
  });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.enableCsrfProtection({
    trustedOrigins: [app.get(ConfigService).getOrThrow<string>("CLIENT_URL")],
  });

  await app.listen(app.get(ConfigService).get<number>("PORT") ?? 3001);
}
await bootstrap();
