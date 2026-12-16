import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.js";
import { StandardSchemaValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: ["http://localhost:3000"], credentials: true });
  app.useGlobalPipes(new StandardSchemaValidationPipe());
  await app.listen(app.get(ConfigService).get<number>("PORT") ?? 3001);
}
await bootstrap();
