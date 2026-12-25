import { ConflictException, Controller, Get, Injectable, Module } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { UserId } from '../auth/auth.guard.js';
import { PrismaService } from '../database/prisma.service.js';
import { eligibleFor } from './eligibility.js';
import { explain } from './explanation.js';
import { MlClient } from './ml-client.js';

const MAX_CANDIDATES = 500; // limit of one request to the ML Service (ADR-1)

@Injectable()
class RecommendationService {
  constructor(private readonly prisma: PrismaService, private readonly ml: MlClient) {}

  /** The sequence of docs/pa2/diagrams/04-sequence-matches. */
  async rankedFor(userId: string) {
    const { answers, preference } = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId }, include: { answers: true, preference: true },
    });
    if (!answers || !preference) {
      throw new ConflictException('Complete the questionnaire and the preferences first');
    }

    const eligible = await this.prisma.user.findMany({
      where: eligibleFor(preference, answers),
      select: { id: true, profile: true, answers: true, preference: true },
      orderBy: { id: 'asc' },
      take: MAX_CANDIDATES,
    });
    if (eligible.length === 0) return { method: null, modelVersion: null, candidates: [] };

    // New random references for every request: the ML Service cannot link two requests.
    const byRef = new Map(eligible.map((c) => [
      randomUUID() as string, { id: c.id, profile: c.profile!, answers: c.answers!, preference: c.preference! },
    ]));
    const { method, modelVersion, results } = await this.ml.predict({ answers, preference }, byRef);
    const ranked = results.map(({ ref, score }) => ({ ...byRef.get(ref)!, score }))
      // The references are random, so equal scores are ordered by id to keep the list stable.
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

    await this.prisma.compatibilityPrediction.createMany({
      data: ranked.map((c) => ({
        studentId: userId, candidateId: c.id, score: c.score, method, modelVersion,
      })),
    });
    return {
      method,
      modelVersion,
      candidates: ranked.map((c) => ({
        id: c.id,
        displayName: c.profile.displayName,
        university: c.profile.university,
        city: c.preference.city,
        score: c.score,
        ...explain(answers, c.answers),
      })),
    };
  }
}

@Controller('recommendations')
class RecommendationController {
  constructor(private readonly recommendations: RecommendationService) {}

  @Get()
  ranked(@UserId() userId: string) {
    return this.recommendations.rankedFor(userId);
  }
}

@Module({ controllers: [RecommendationController], providers: [RecommendationService, MlClient] })
export class RecommendationModule {}
