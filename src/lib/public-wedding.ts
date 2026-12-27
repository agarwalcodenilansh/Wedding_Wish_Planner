import type { Claim, Goal, Wedding } from "@/db/schema";
import {
  computeGoalProgress,
  isActiveClaim,
  parseWeddingPhotos,
} from "@/lib/format";
import { isDemoSlug } from "@/lib/demo";
import { availablePaymentMethods } from "@/lib/money";

/**
 * The single public projection of a wedding, shared by the guest API
 * and the server-rendered guest page so privacy rules cannot drift
 * between them.
 *
 * Privacy (server-side, not just hidden in the UI):
 * - No UPI id/QR, no messages, no couple phone — ever.
 * - showAmounts=false: per-goal totals AND individual amounts are
 *   stripped (null) before leaving the server. With one contributor a
 *   goal total IS that person's amount, so totals must go too.
 * - showNames=false: contributor names stripped.
 * - Expired unpaid pledges no longer count or appear.
 */
export function publicWeddingView(wedding: Wedding) {
  return {
    slug: wedding.slug,
    partner1Name: wedding.partner1Name,
    partner2Name: wedding.partner2Name,
    weddingDate: wedding.weddingDate,
    story: wedding.story,
    coverImage: wedding.coverImage,
    photos: parseWeddingPhotos(wedding.photos),
    showNames: wedding.showNames,
    showAmounts: wedding.showAmounts,
    allowAnonymous: wedding.allowAnonymous,
    isPaused: wedding.isPaused,
    language: wedding.language,
    hashtag: wedding.hashtag,
    venueName: wedding.venueName,
    venueAddress: wedding.venueAddress,
    spotifyUrl: wedding.spotifyUrl,
    driveUrl: wedding.driveUrl,
    showPlaylist: wedding.showPlaylist,
    cardTemplateId: wedding.cardTemplateId,
    currency: wedding.currency,
    timezone: wedding.timezone,
    // Method NAMES only, so the claim sheet can offer what exists.
    // The details (UPI id, payment link, bank text) are revealed
    // only after a claim, exactly as UPI always was.
    paymentMethods: availablePaymentMethods(wedding),
    isDemo: isDemoSlug(wedding.slug),
  };
}

export function publicGoalsView(
  wedding: Wedding,
  allGoals: Goal[],
  allClaims: Claim[]
) {
  const demo = isDemoSlug(wedding.slug);
  return allGoals
    .filter((g) => g.status !== "hidden" && g.status !== "deleted")
    .map((goal) => {
      const goalClaims = allClaims.filter((c) => c.goalId === goal.id);
      const activeClaims = goalClaims.filter((c) => isActiveClaim(c));
      const progress = computeGoalProgress(goal, goalClaims);

      const publicContributors =
        wedding.showNames || wedding.showAmounts
          ? activeClaims.map((c) => ({
              id: c.id,
              name: wedding.showNames ? c.guestName : null,
              amount: wedding.showAmounts ? c.amount : null,
              status: c.status,
            }))
          : [];

      return {
        id: goal.id,
        title: goal.title,
        description: goal.description,
        image: goal.image,
        type: goal.type,
        targetAmount: goal.targetAmount,
        allowOverfund: goal.allowOverfund,
        sortOrder: goal.sortOrder,
        // Amounts leave the server only when the couple opted in.
        receivedAmount: wedding.showAmounts ? progress.receivedAmount : null,
        pledgedAmount: wedding.showAmounts ? progress.pledgedAmount : null,
        totalCommitted: wedding.showAmounts ? progress.totalCommitted : null,
        publicContributorCount:
          wedding.showNames || wedding.showAmounts
            ? progress.activeClaimCount
            : null,
        displayStatus: progress.displayStatus,
        canClaim: !demo && !wedding.isPaused && progress.canClaim,
        contributors: publicContributors,
      };
    });
}
