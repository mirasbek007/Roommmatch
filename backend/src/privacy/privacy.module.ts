import { Body, Controller, ForbiddenException, Injectable, Module, Post } from '@nestjs/common';
import { IsIn } from 'class-validator';
import { UserId } from '../auth/auth.guard.js';
import { PrismaService } from '../database/prisma.service.js';

/** Version of the consent text shown by the Mobile App. */
export const CONSENT_TEXT_VERSION = 'draft-1';

class Consent {
  @IsIn([CONSENT_TEXT_VERSION])
  textVersion: string;
}

@Injectable()
export class ConsentService {
  constructor(private readonly prisma: PrismaService) {}

  async given(userId: string): Promise<boolean> {
    const where = { userId, purpose: 'service', withdrawnAt: null } as const;
    return (await this.prisma.consentRecord.count({ where })) > 0;
  }

  /** FR-13: nothing about a student is saved before the consent is recorded. */
  async require(userId: string): Promise<void> {
    if (!(await this.given(userId))) throw new ForbiddenException('Consent is required first');
  }

  async give(userId: string, textVersion: string): Promise<void> {
    if (await this.given(userId)) return;
    await this.prisma.consentRecord.create({ data: { userId, purpose: 'service', textVersion } });
  }
}

@Controller('me/consent')
class ConsentController {
  constructor(private readonly consent: ConsentService) {}

  @Post()
  async give(@UserId() userId: string, @Body() body: Consent) {
    await this.consent.give(userId, body.textVersion);
    return { given: true };
  }
}

@Module({ controllers: [ConsentController], providers: [ConsentService], exports: [ConsentService] })
export class PrivacyModule {}
