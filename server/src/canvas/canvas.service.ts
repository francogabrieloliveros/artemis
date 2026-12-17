import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { randomInt } from "crypto";
import { CanvasRepository } from "./canvas.repository.js";
import { type Canvas } from "./schema/canvas.schema.js";
import { type CreateCanvasDto } from "./dto/create.dto.js";
import { type UpdateCanvasDto } from "./dto/update.dto.js";
import { type RemoveCanvasDto } from "./dto/remove.dto.js";

@Injectable()
export class CanvasService {
  constructor(private readonly canvasRepository: CanvasRepository) {}

  async generateCode(): Promise<string> {
    const CODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const CODE_LENGTH = 7;

    let code: string = "";

    while (!code || (await this.canvasRepository.findByCode(code))) {
      for (let i = 0; i < CODE_LENGTH; i++) {
        code += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
      }
    }
    return code;
  }

  async create(createDto: CreateCanvasDto): Promise<Canvas> {
    const code = await this.generateCode();

    return await this.canvasRepository.create(
      code,
      createDto.owner_id,
      createDto.width,
      createDto.height,
      createDto.is_public,
    );
  }

  async findByCode(code: string): Promise<Canvas> {
    const canvas = await this.canvasRepository.findByCode(code);
    if (!canvas)
      throw new NotFoundException(`Canvas with code ${code} not found`);

    return canvas;
  }

  async findByOwner(ownerId: string): Promise<Canvas[]> {
    return await this.canvasRepository.findByOwner(ownerId);
  }

  async findAllPublic(): Promise<(Canvas & { username: string })[]> {
    return await this.canvasRepository.findAllPublic();
  }

  async update(
    updateDto: UpdateCanvasDto & { code: string },
  ): Promise<Canvas | null> {
    const canvas = await this.canvasRepository.findByCode(updateDto.code);
    if (!canvas)
      throw new NotFoundException(
        `Canvas with code ${updateDto.code} not found`,
      );

    if (canvas.owner_id !== updateDto.requester_id)
      throw new ForbiddenException("Only the canvas owner can update settings");

    return this.canvasRepository.update(
      updateDto.code,
      updateDto.width ?? undefined,
      updateDto.height ?? undefined,
      updateDto.is_public ?? undefined,
    );
  }

  async remove(removeDto: RemoveCanvasDto & { code: string }): Promise<void> {
    const canvas = await this.canvasRepository.findByCode(removeDto.code);
    if (!canvas)
      throw new NotFoundException(
        `Canvas with code ${removeDto.code} not found`,
      );

    if (canvas.owner_id !== removeDto.requester_id)
      throw new ForbiddenException(
        "Only the canvas owner can delete the canvas",
      );

    await this.canvasRepository.remove(removeDto.code);
  }
}
