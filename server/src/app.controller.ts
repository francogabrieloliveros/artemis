import { Controller, Get } from "@nestjs/common";
import { AppService } from "./app.service.js";
import type { RootResponse, HealthResponse } from "./app.service.js";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): RootResponse {
    return this.appService.getHello();
  }

  @Get("health")
  getHealth(): HealthResponse {
    return this.appService.getHealth();
  }
}
