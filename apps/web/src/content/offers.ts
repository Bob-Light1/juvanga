// DEC-16: where a free course points to the next paid offer. This lives in app code, not in the
// immutable course document, so offer wording can change without a new course version.
export const offerPath = '/offers/n1';

type CourseBridge = { bridges: Record<string, number>; offer: string };
export const courseBridges: Record<string, CourseBridge> = {
  'premiers-pas-ia': {
    // Lesson ID → index of the bridge text in messages.offer.bridges.
    bridges: { 'check-and-improve': 0, 'give-context': 1, 'second-opinion': 2 },
    offer: offerPath,
  },
};

export const bridgeFor = (courseId: string, lessonId: string) => courseBridges[courseId]?.bridges[lessonId];
export const offerFor = (courseId: string) => courseBridges[courseId]?.offer;

// Approved launch prices excluding tax, in integer XAF (DEC-15), in the order of messages.offer.prices.
export const n1Prices = [200_000, 170_000, 1_500_000, 50_000] as const;
