import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { StrokesRepository } from "./strokes.repository.js";
import { CanvasRepository } from "../canvas.repository.js";
import { type CreateStrokeDto } from "./dto/create-strokes.dto.js";

@Injectable()
export class StrokesService {
  constructor(
    private readonly strokesRepository: StrokesRepository,
    private readonly canvasRepository: CanvasRepository,
  ) {}

  async createStrokes(
    code: string,
    authorId: string,
    strokes: CreateStrokeDto[],
  ) {
    const canvas = await this.canvasRepository.findByCode(code);
    if (!canvas) {
      throw new NotFoundException(`Canvas with code ${code} not found`);
    }

    return await this.strokesRepository.create(
      canvas.id,
      strokes.map((s) => ({
        author_id: authorId,
        points: s.points,
        color: s.color,
        brush_width: s.brush_width,
        erase: s.erase,
      })),
    );
  }

  async getStrokes(code: string) {
    const canvas = await this.canvasRepository.findByCode(code);
    if (!canvas) {
      throw new NotFoundException(`Canvas with code ${code} not found`);
    }

    return await this.strokesRepository.findByCanvas(canvas.id);
  }

  async undoStroke(code: string, userId: string, strokeId: string) {
    const canvasId = await this.findOwnStroke(code, userId, strokeId);
    await this.strokesRepository.undoStroke(canvasId, strokeId);
  }

  async redoStroke(code: string, userId: string, strokeId: string) {
    const canvasId = await this.findOwnStroke(code, userId, strokeId);
    await this.strokesRepository.redoStroke(canvasId, strokeId);
  }

  private async findOwnStroke(code: string, userId: string, strokeId: string) {
    const canvas = await this.canvasRepository.findByCode(code);
    const stroke = await this.strokesRepository.findById(strokeId);

    if (!canvas || !stroke || canvas.id !== stroke.canvas_id)
      throw new NotFoundException("Canvas or stroke not found");

    if (stroke.author_id !== userId)
      throw new ForbiddenException(
        "You can only undo or redo your own strokes",
      );

    return canvas.id;
  }
}
