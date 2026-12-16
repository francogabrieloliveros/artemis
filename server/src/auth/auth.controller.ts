import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import {
  Authenticate,
  Public,
  TokenService,
  CurrentUser,
} from "@nestjs/authentication";
import { type SignUpDto, signUpSchema } from "./dto/signup.dto.js";
import { type LoginDto, loginSchema } from "./dto/login.dto.js";
import { type RefreshDto, refreshSchema } from "./dto/refresh.dto.js";
import { type User } from "../users/schemas/user.schema.js";

@Public()
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly tokenService: TokenService,
  ) {}

  @Post("sign-up")
  @HttpCode(HttpStatus.CREATED)
  async signup(@Body({ schema: signUpSchema }) body: SignUpDto) {
    const user = await this.authService.register(
      body.username,
      body.email,
      body.password,
    );

    const {
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresIn: expires_in,
    } = await this.tokenService.issue(user.id, {
      method: "password",
      claims: { amr: ["pwd"] },
    });

    return { user, access_token, refresh_token, expires_in };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(@Body({ schema: loginSchema }) body: LoginDto) {
    const user = await this.authService.validate(body.email, body.password);
    if (!user) throw new UnauthorizedException("Invalid email or password");

    const {
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresIn: expires_in,
    } = await this.tokenService.issue(user.id, {
      method: "password",
      claims: { amr: ["pwd"] },
    });

    return { user, access_token, refresh_token, expires_in };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @Authenticate()
  async logout(@CurrentUser() user: User) {
    return await this.tokenService.revokeAll(user.id);
  }

  @Post("/refresh")
  @Public()
  @HttpCode(HttpStatus.OK)
  async refresh(@Body({ schema: refreshSchema }) body: RefreshDto) {
    return await this.tokenService.refresh(body.refreshToken);
  }

  @Get("me")
  @HttpCode(HttpStatus.OK)
  @Authenticate()
  async me(@CurrentUser() user: User) {
    const { password_hash: _, ...publicDetails } = user;
    return publicDetails;
  }
}
