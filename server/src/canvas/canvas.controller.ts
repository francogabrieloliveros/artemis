import {
  Post,
  Get,
  Patch,
  Delete,
  HttpCode,
  HttpStatus,
  Body,
  Param,
  Controller,
} from "@nestjs/common";
import { CanvasService } from "./canvas.service.js";
import { type CreateCanvasDto, createCanvasSchema } from "./dto/create.dto.js";
import { updateCanvasSchema, type UpdateCanvasDto } from "./dto/update.dto.js";
import { removeCanvasSchema, type RemoveCanvasDto } from "./dto/remove.dto.js";
import { Canvas } from "./schema/canvas.schema.js";
import { Authenticate, CurrentUser, Public } from "@nestjs/authentication";
import { type PublicUser } from "../users/schemas/user.schema.js";

@Controller("canvas")
export class CanvasController {
  constructor(private readonly canvasService: CanvasService) {}

  @Get("me")
  @HttpCode(HttpStatus.OK)
  @Authenticate()
  async getUserCanvases(@CurrentUser() user: PublicUser): Promise<Canvas[]> {
    return this.canvasService.findByOwner(user.id);
  }

  @Get("public")
  @Public()
  @HttpCode(HttpStatus.OK)
  async getPublicCanvases() {
    return this.canvasService.findAllPublic();
  }

  @Get(":code")
  @Authenticate()
  @HttpCode(HttpStatus.OK)
  async getCanvas(@Param("code") code: string): Promise<Canvas | null> {
    return await this.canvasService.findByCode(code);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Authenticate()
  async createCanvas(
    @CurrentUser() user: PublicUser,
    @Body({ schema: createCanvasSchema }) body: CreateCanvasDto,
  ): Promise<Canvas> {
    return await this.canvasService.create(body);
  }

  @Patch(":code")
  @HttpCode(HttpStatus.OK)
  @Authenticate()
  async editCanvas(
    @CurrentUser() user: PublicUser,
    @Param("code") code: string,
    @Body({ schema: updateCanvasSchema }) body: UpdateCanvasDto,
  ) {
    return this.canvasService.update({ code, ...body });
  }

  @Delete(":code")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Authenticate()
  async deleteCanvas(
    @CurrentUser() user: PublicUser,
    @Param("code") code: string,
    @Body({ schema: removeCanvasSchema }) body: RemoveCanvasDto,
  ) {
    return this.canvasService.remove({ code, ...body });
  }
}
