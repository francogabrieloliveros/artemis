import { Controller, Get, Param, Query, Redirect, Res } from "@nestjs/common";
import { OidcService, Public } from "@nestjs/authentication";
import { type Response } from "express";
import { ConfigService } from "@nestjs/config";

@Public()
@Controller("auth/oidc")
export class OidcController {
  constructor(
    private readonly oidcService: OidcService,
    private readonly configService: ConfigService,
  ) {}

  @Get(":provider/login")
  async login(
    @Res() res: Response,
    @Param("provider") provider: string,
    @Query("redirectTo") redirectTo?: string,
  ) {
    const { url, cookies } = await this.oidcService.start(provider, {
      redirectTo,
    });
    cookies.forEach((cookie) => res.append("Set-Cookie", cookie));
    return res.redirect(url);
  }

  @Get(":provider/callback")
  async callback(
    @Param("provider") provider: string,
    @Query() query: Record<string, string>,
    @Res() res: Response,
  ) {
    const { url, cookies } = await this.oidcService.finish(provider, query);
    for (const cookie of cookies) res.append("Set-Cookie", cookie);

    const path = url.startsWith("/") && !url.startsWith("//") ? url : "/";
    res.redirect(
      new URL(
        path,
        this.configService.getOrThrow<string>("CLIENT_URL"),
      ).toString(),
    );
  }
}
