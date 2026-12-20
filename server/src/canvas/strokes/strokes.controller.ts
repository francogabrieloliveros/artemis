import {
  Post,
  Get,
  HttpCode,
  HttpStatus,
  Body,
  Param,
  Controller,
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
    return this.strokesService.createStrokes(code, user.id, body);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Authenticate()
  async getStrokes(@Param("code") code: string) {
    return this.strokesService.getStrokes(code);
  }
}
