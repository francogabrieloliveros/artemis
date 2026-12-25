import {
  Post,
  Get,
  HttpCode,
  HttpStatus,
  Body,
  Param,
  Controller,
  Delete,
  ParseUUIDPipe,
} from "@nestjs/common";
import { StrokesService } from "./strokes.service.js";
import {
  createStrokesSchema,
  type CreateStrokeDto,
} from "./dto/create-strokes.dto.js";
import { Authenticate, CurrentUser } from "@nestjs/authentication";
import { type PublicUser } from "../../users/schemas/user.schema.js";

@Controller("canvas/:code/strokes")
export class StrokesController {
  constructor(private readonly strokesService: StrokesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Authenticate()
  async createStrokes(
    @CurrentUser() user: PublicUser,
    @Param("code") code: string,
    @Body({ schema: createStrokesSchema }) body: CreateStrokeDto[],
  ) {
    return await this.strokesService.createStrokes(code, user.id, body);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Authenticate()
  async getStrokes(@Param("code") code: string) {
    return this.strokesService.getStrokes(code);
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Authenticate()
  async undoStroke(
    @CurrentUser() user: PublicUser,
    @Param("code") code: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return await this.strokesService.undoStroke(code, user.id, id);
  }

  @Post(":id/restore")
  @HttpCode(HttpStatus.NO_CONTENT)
  @Authenticate()
  async redoStroke(
    @CurrentUser() user: PublicUser,
    @Param("code") code: string,
    @Param("id", ParseUUIDPipe) id: string,
  ) {
    return await this.strokesService.redoStroke(code, user.id, id);
  }
}
