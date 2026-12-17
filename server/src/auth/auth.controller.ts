import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import {
  Authenticate,
  CurrentUser,
  Public,
  SignInService,
} from "@nestjs/authentication";
import { AuthService } from "./auth.service.js";
import { type SignUpDto, signUpSchema } from "./dto/signup.dto.js";
import { type LoginDto, loginSchema } from "./dto/login.dto.js";
import { type PublicUser } from "../users/schemas/user.schema.js";

@Public()
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly signInService: SignInService,
  ) {}

  @Post("sign-up")
  @HttpCode(HttpStatus.CREATED)
  async signup(
    @Body({ schema: signUpSchema }) body: SignUpDto,
  ): Promise<{ user: PublicUser }> {
    const user = (await this.authService.register(
      body.username,
      body.email,
      body.password,
    )) as PublicUser;

    await this.signInService.signIn(user.id, {
      method: "password",
    });
    return { user };
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  async login(
    @Body({ schema: loginSchema }) body: LoginDto,
  ): Promise<{ user: PublicUser }> {
    const user = await this.authService.validate(body.email, body.password);
    if (!user) throw new UnauthorizedException("Invalid email or password");

    await this.signInService.signIn(user.id, {
      method: "password",
    });
    return { user };
  }

  @Post("logout")
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout() {
    if (!(await this.signInService.signOut()))
      throw new UnauthorizedException("No active session");
  }

  @Get("me")
  @HttpCode(HttpStatus.OK)
  @Authenticate()
  async me(@CurrentUser() user: PublicUser) {
    return user;
  }
}
