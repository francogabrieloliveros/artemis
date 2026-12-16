import { Injectable } from "@nestjs/common";
import {
  AuthenticationStorage,
  InMemoryRefreshTokenStore,
} from "@nestjs/authentication";

@Injectable()
export class RefreshTokenStorageProvider {
  private readonly store = new InMemoryRefreshTokenStore();

  constructor(private readonly storage: AuthenticationStorage) {
    this.storage.registerSource({ refreshTokens: this.store });
  }
}
