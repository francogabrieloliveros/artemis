import { Injectable } from "@nestjs/common";

export interface RootResponse {
  name: string;
  version: string;
  status: string;
}

export interface HealthResponse {
  status: string;
  timestamp: number;
  version: string;
}

@Injectable()
export class AppService {
  async getHello(): Promise<RootResponse> {
    return { name: "Artemis API", version: "1.0.0", status: "running" };
  }

  async getHealth(): Promise<HealthResponse> {
    return {
      status: "healthy",
      timestamp: Date.now(),
      version: "1.0.0",
    };
  }
}
