import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import type { AccommodationPreference, QuestionnaireResponse } from '../generated/prisma/client.js';

const TIMEOUT_MS = 3000; // ADR-1

export interface Prediction {
  method: 'model' | 'rules';
  modelVersion: string;
  /** In descending order of score. */
  results: { ref: string; score: number }[];
}

type StudentData = { answers: QuestionnaireResponse; preference: AccommodationPreference };

/** The fields of StudentAnswers in ml-service/app/student_answers.py. No name, no email. */
const toMlAnswers = ({ answers: a, preference: p }: StudentData) => ({
  bedtime: a.bedtime.toNumber(),
  wake: a.wake.toNumber(),
  cleanliness: a.cleanliness,
  noise: a.noise,
  quiet_study: a.quietStudy,
  guests: a.guests,
  smokes: a.smokes,
  accepts_smoker: p.acceptsSmoker,
  budget_min: p.budgetMin,
  budget_max: p.budgetMax,
  chores: a.chores,
  conflict: a.conflict,
});

/** Throws unless the body has one valid score for every candidate, best first. */
function parse(body: any, refs: Set<string>): Prediction {
  const results = body?.results;
  if (!['model', 'rules'].includes(body?.method) || typeof body.model_version !== 'string'
    || !Array.isArray(results) || results.length !== refs.size) throw new Error('unexpected response');
  const missing = new Set(refs);
  let previous = 1;
  for (const { candidate_ref: ref, compatibility_score: score } of results) {
    if (!missing.delete(ref) || typeof score !== 'number' || !(score >= 0 && score <= previous)) {
      throw new Error('unexpected result');
    }
    previous = score;
  }
  return {
    method: body.method,
    modelVersion: body.model_version,
    results: results.map((r: any) => ({ ref: r.candidate_ref, score: r.compatibility_score })),
  };
}

@Injectable()
export class MlClient {
  private readonly log = new Logger(MlClient.name);
  url = process.env.ML_SERVICE_URL ?? 'http://127.0.0.1:8000';

  /** FR-14: any failure becomes 503. A score is never invented. */
  async predict(student: StudentData, candidates: Map<string, StudentData>): Promise<Prediction> {
    try {
      const response = await fetch(`${this.url}/predict-compatibility`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          student: toMlAnswers(student),
          candidates: [...candidates].map(([ref, data]) => ({
            candidate_ref: ref, answers: toMlAnswers(data),
          })),
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`status ${response.status}`);
      return parse(await response.json(), new Set(candidates.keys()));
    } catch (error) {
      this.log.error(`ML Service failed: ${error instanceof Error ? error.message : error}`);
      throw new ServiceUnavailableException('Compatibility scores are unavailable. Try again later.');
    }
  }
}
