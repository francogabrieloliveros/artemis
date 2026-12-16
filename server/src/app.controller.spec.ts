import { Test, TestingModule } from "@nestjs/testing";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";

describe("AppController", () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe("root", () => {
    it("should return name, version, and status", async () => {
      expect(await appController.getHello()).toEqual({
        name: "Artemis API",
        version: "1.0.0",
        status: "running",
      });
    });
  });

  describe("health", () => {
    it("should return status, timestamp, and version", async () => {
      const health = await appController.getHealth();
      expect(health.status).toBe("healthy");
      expect(health.version).toBe("1.0.0");
      expect(typeof health.timestamp).toBe("number");
    });
  });
});
