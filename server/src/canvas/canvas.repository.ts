import { Injectable } from "@nestjs/common";
import { type Canvas } from "./schema/canvas.schema.js";
import { UsersRepository } from "../users/users.repository.js";

@Injectable()
export class CanvasRepository {
  constructor(private readonly usersRepository: UsersRepository) {}

  // This is a placeholder
  private readonly canvases: Canvas[] = [
    {
      id: crypto.randomUUID(),
      owner_id: "550e8400-e29b-41d4-a716-446655440002",
      width: 1920,
      height: 1080,
      is_public: false,
      code: "FFFFFFF",
    },
  ];

  async findByCode(code: string): Promise<Canvas | undefined> {
    return this.canvases.find((canvas) => canvas.code === code);
  }

  async findByOwner(ownerId: string): Promise<Canvas[] | []> {
    return this.canvases.filter((canvas) => canvas.owner_id === ownerId);
  }

  async findAllPublic(): Promise<(Canvas & { username: string })[] | []> {
    const publicCanvases = this.canvases.filter((canvas) => canvas.is_public);

    return Promise.all(
      publicCanvases.map(async (canvas) => {
        const owner = await this.usersRepository.findById(canvas.owner_id);
        return { ...canvas, username: owner!.username };
      }),
    );
  }

  async create(
    code: string,
    ownerId: string,
    width: number,
    height: number,
    isPublic: boolean,
  ): Promise<Canvas> {
    const newCanvas: Canvas = {
      id: crypto.randomUUID(),
      code,
      owner_id: ownerId,
      width,
      height,
      is_public: isPublic,
    };

    this.canvases.push(newCanvas);
    return newCanvas;
  }

  async update(
    code: string,
    width?: number,
    height?: number,
    isPublic?: boolean,
  ): Promise<Canvas | null> {
    const canvas = (await this.findByCode(code))!;
    const canvasIndex = this.canvases.findIndex((c) => c === canvas);
    const newCanvas = { ...canvas };
    newCanvas.width = width ?? newCanvas.width;
    newCanvas.height = height ?? newCanvas.height;
    newCanvas.is_public = isPublic ?? newCanvas.is_public;

    this.canvases[canvasIndex] = newCanvas;
    return newCanvas;
  }

  async remove(code: string) {
    const canvas = await this.findByCode(code);
    const canvasIndex = this.canvases.findIndex((c) => c === canvas);
    this.canvases.splice(canvasIndex, 1);
  }
}
