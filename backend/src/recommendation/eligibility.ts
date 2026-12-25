import { Prisma } from '../generated/prisma/client.js';
import type { AccommodationPreference, QuestionnaireResponse } from '../generated/prisma/client.js';

/**
 * FR-06: the students who break no mandatory constraint, checked in both directions.
 * A constraint counts if at least one of the two students marked it as mandatory.
 */
export function eligibleFor(
  me: AccommodationPreference, myAnswers: QuestionnaireResponse,
): Prisma.UserWhereInput {
  const sameCity: Prisma.AccommodationPreferenceWhereInput = {
    city: { equals: me.city, mode: 'insensitive' },
  };
  const budgetsOverlap: Prisma.AccommodationPreferenceWhereInput = {
    budgetMin: { lte: me.budgetMax }, budgetMax: { gte: me.budgetMin },
  };
  const rules: Prisma.AccommodationPreferenceWhereInput[] = [
    me.cityMandatory ? sameCity : { OR: [{ cityMandatory: false }, sameCity] },
    me.budgetMandatory ? budgetsOverlap : { OR: [{ budgetMandatory: false }, budgetsOverlap] },
  ];
  if (myAnswers.smokes) rules.push({ OR: [{ smokingMandatory: false }, { acceptsSmoker: true }] });

  const onlyNonSmokers = me.smokingMandatory && !me.acceptsSmoker;
  return {
    id: { not: me.userId },
    blockedAt: null,
    profile: { is: { visible: true } },
    answers: { is: onlyNonSmokers ? { smokes: false } : {} },
    preference: { is: { AND: rules } },
  };
}
