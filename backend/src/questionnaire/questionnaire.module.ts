import { Body, Controller, Get, Injectable, Module, NotFoundException, Put } from '@nestjs/common';
import { IsBoolean, IsIn, IsInt, IsNumber, Max, Min } from 'class-validator';
import { UserId } from '../auth/auth.guard.js';
import { PrismaService } from '../database/prisma.service.js';
import { Chores, Conflict } from '../generated/prisma/enums.js';
import { ConsentService, PrivacyModule } from '../privacy/privacy.module.js';

// The ranges are the same as in ml-service/app/student_answers.py.
export class Answers {
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(20) @Max(28) bedtime: number;
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(4) @Max(14) wake: number;
  @IsInt() @Min(1) @Max(5) cleanliness: number;
  @IsInt() @Min(1) @Max(5) noise: number;
  @IsInt() @Min(1) @Max(5) quietStudy: number;
  @IsInt() @Min(1) @Max(5) guests: number;
  @IsBoolean() smokes: boolean;
  @IsIn(Object.values(Chores)) chores: Chores;
  @IsIn(Object.values(Conflict)) conflict: Conflict;
}

@Injectable()
class QuestionnaireService {
  constructor(private readonly prisma: PrismaService, private readonly consent: ConsentService) {}

  async save(userId: string, answers: Answers) {
    await this.consent.require(userId);
    await this.prisma.questionnaireResponse.upsert({
      where: { userId }, create: { userId, ...answers }, update: { ...answers },
    });
    return this.read(userId);
  }

  async read(userId: string): Promise<Answers> {
    const row = await this.prisma.questionnaireResponse.findUnique({
      where: { userId }, omit: { userId: true, updatedAt: true },
    });
    if (!row) throw new NotFoundException('The questionnaire is not completed');
    return { ...row, bedtime: row.bedtime.toNumber(), wake: row.wake.toNumber() };
  }
}

@Controller('me/answers')
class QuestionnaireController {
  constructor(private readonly questionnaire: QuestionnaireService) {}

  @Get()
  read(@UserId() userId: string) {
    return this.questionnaire.read(userId);
  }

  @Put()
  save(@UserId() userId: string, @Body() answers: Answers) {
    return this.questionnaire.save(userId, answers);
  }
}

@Module({
  imports: [PrivacyModule],
  controllers: [QuestionnaireController],
  providers: [QuestionnaireService],
})
export class QuestionnaireModule {}
