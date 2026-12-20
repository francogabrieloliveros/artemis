import { Module } from "@nestjs/common";
import { CanvasController } from "./canvas.controller.js";
import { CanvasRepository } from "./canvas.repository.js";
import { CanvasService } from "./canvas.service.js";
import { StrokesController } from "./strokes/strokes.controller.js";
import { StrokesRepository } from "./strokes/strokes.repository.js";
import { StrokesService } from "./strokes/strokes.service.js";
import { UsersModule } from "../users/users.module.js";

@Module({
  controllers: [CanvasController, StrokesController],
  imports: [UsersModule],
  providers: [
    CanvasRepository,
    CanvasService,
    StrokesRepository,
    StrokesService,
  ],
})
export class CanvasModule {}
