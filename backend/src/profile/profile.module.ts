import {
  BadRequestException, Body, Controller, Get, Injectable, Module, NotFoundException, Put,
} from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';
import { UserId } from '../auth/auth.guard.js';
import { PrismaService } from '../database/prisma.service.js';
import { ConsentService, PrivacyModule } from '../privacy/privacy.module.js';

const Trimmed = () => Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));
const MAX_BUDGET = 10_000_000;

class Profile {
  @Trimmed() @IsString() @MinLength(1) @MaxLength(60) displayName: string;
  @Trimmed() @IsString() @MinLength(1) @MaxLength(120) university: string;
}

class Preferences {
  @Trimmed() @IsString() @MinLength(1) @MaxLength(60) city: string;
  @IsInt() @Min(0) @Max(MAX_BUDGET) budgetMin: number;
  @IsInt() @Min(1) @Max(MAX_BUDGET) budgetMax: number;
  @IsBoolean() acceptsSmoker: boolean;
  @IsBoolean() cityMandatory: boolean;
  @IsBoolean() budgetMandatory: boolean;
  @IsBoolean() smokingMandatory: boolean;
}

@Injectable()
class ProfileService {
  constructor(private readonly prisma: PrismaService, private readonly consent: ConsentService) {}

  async readProfile(userId: string) {
    const row = await this.prisma.studentProfile.findUnique({
      where: { userId }, select: { displayName: true, university: true },
    });
    if (!row) throw new NotFoundException('The profile is not completed');
    return row;
  }

  async saveProfile(userId: string, profile: Profile) {
    await this.consent.require(userId);
    await this.prisma.studentProfile.upsert({
      where: { userId }, create: { userId, ...profile }, update: { ...profile },
    });
    return this.readProfile(userId);
  }

  async readPreferences(userId: string) {
    const row = await this.prisma.accommodationPreference.findUnique({
      where: { userId }, omit: { userId: true },
    });
    if (!row) throw new NotFoundException('The preferences are not completed');
    return row;
  }

  async savePreferences(userId: string, preferences: Preferences) {
    if (preferences.budgetMin > preferences.budgetMax) {
      throw new BadRequestException(['budgetMin must not be greater than budgetMax']);
    }
    await this.consent.require(userId);
    await this.prisma.accommodationPreference.upsert({
      where: { userId }, create: { userId, ...preferences }, update: { ...preferences },
    });
    return this.readPreferences(userId);
  }
}

@Controller('me')
class ProfileController {
  constructor(private readonly profiles: ProfileService) {}

  @Get('profile')
  readProfile(@UserId() userId: string) {
    return this.profiles.readProfile(userId);
  }

  @Put('profile')
  saveProfile(@UserId() userId: string, @Body() profile: Profile) {
    return this.profiles.saveProfile(userId, profile);
  }

  @Get('preferences')
  readPreferences(@UserId() userId: string) {
    return this.profiles.readPreferences(userId);
  }

  @Put('preferences')
  savePreferences(@UserId() userId: string, @Body() preferences: Preferences) {
    return this.profiles.savePreferences(userId, preferences);
  }
}

@Module({ imports: [PrivacyModule], controllers: [ProfileController], providers: [ProfileService] })
export class ProfileModule {}
