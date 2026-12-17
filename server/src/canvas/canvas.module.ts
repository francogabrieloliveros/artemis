import { Module } from "@nestjs/common";
import { CanvasController } from "./canvas.controller.js";
import { CanvasRepository } from "./canvas.repository.js";
import { CanvasService } from "./canvas.service.js";
import { UsersModule } from "../users/users.module.js";

@Module({
  controllers: [CanvasController],
  imports: [UsersModule],
  providers: [CanvasRepository, CanvasService],
})
export class CanvasModule {}
