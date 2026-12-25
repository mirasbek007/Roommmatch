import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../database/prisma.service.js';
import { Prisma } from '../generated/prisma/client.js';

const SESSION_DAYS = 7;
const BCRYPT_ROUNDS = 12;
// Compared when the email is unknown, so that the answer takes as long as for a known one.
const UNKNOWN_USER_HASH = bcrypt.hashSync(randomBytes(16).toString('hex'), BCRYPT_ROUNDS);

// Only the hash is stored, so a copy of the database contains no usable token.
const hashOf = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(email: string, password: string): Promise<{ id: string }> {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    try {
      return await this.prisma.user.create({ data: { email, passwordHash }, select: { id: true } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  async signIn(email: string, password: string): Promise<{ token: string }> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    const matches = await bcrypt.compare(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
    if (!user || !matches) throw new UnauthorizedException('Wrong email or password');
    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await this.prisma.session.create({ data: { userId: user.id, tokenHash: hashOf(token), expiresAt } });
    return { token };
  }

  async signOut(token: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { tokenHash: hashOf(token) } });
  }

  async userIdOf(token: string): Promise<string> {
    const session = await this.prisma.session.findUnique({ where: { tokenHash: hashOf(token) } });
    if (!session || session.expiresAt <= new Date()) throw new UnauthorizedException();
    return session.userId;
  }
}
