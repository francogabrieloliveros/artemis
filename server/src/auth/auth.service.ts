import { ConflictException, Injectable } from "@nestjs/common";
import { PasswordHasher } from "@nestjs/authentication";
import { UsersRepository } from "../users/users.repository.js";

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(username: string, email: string, password: string) {
    if (await this.userRepository.findByEmail(email))
      throw new ConflictException("Email already used");

    if (await this.userRepository.findByUsername(username))
      throw new ConflictException("Username already used");

    const { password_hash: _, ...publicDetails } =
      await this.userRepository.create({
        username,
        email,
        password_hash: await this.passwordHasher.hash(password),
      });

    return publicDetails;
  }

  async validate(email: string, password: string) {
    const found = await this.userRepository.findByEmail(email);
    if (!found) return null;

    if (!(await this.passwordHasher.verify(password, found.password_hash)))
      return null;

    if (this.passwordHasher.needsRehash(found.password_hash)) {
      // TODO: update hashed password in database
    }

    const { password_hash: _, ...publicDetails } = found;
    return publicDetails;
  }
}
