import { Controller, Get } from "@nestjs/common";
import { AppService } from "./app.service.js";
import type { RootResponse, HealthResponse } from "./app.service.js";
import { Public } from "@nestjs/authentication";

@Public()
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  async getHello(): Promise<RootResponse> {
    return await this.appService.getHello();
  }

  @Get("health")
  async getHealth(): Promise<HealthResponse> {
    return await this.appService.getHealth();
  }
}
