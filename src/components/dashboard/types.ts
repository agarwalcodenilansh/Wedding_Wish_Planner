export interface DashboardWedding {
  id: string;
  coupleId: string;
  slug: string;
  partner1Name: string;
  partner2Name: string;
  weddingDate: string;
  story: string;
  coverImage: string | null;
  currency?: string;
  timezone?: string;
  upiId: string | null;
  upiQrImage: string | null;
  paymentLink?: string | null;
  bankDetails?: string | null;
  showNames: boolean;
  showAmounts: boolean;
  allowAnonymous: boolean;
  isPaused: boolean;
  language: string;
  hashtag?: string | null;
  venueName?: string | null;
  venueAddress?: string | null;
  spotifyUrl?: string | null;
  driveUrl?: string | null;
  showPlaylist: boolean;
  cardTemplateId?: string | null;
}

export interface DashboardGoal {
  id: string;
  weddingId: string;
  title: string;
  description: string;
  image: string | null;
  type: "contribution" | "item" | "open" | string;
  targetAmount: number | null;
  allowOverfund: boolean;
  status: string;
  sortOrder: number;
  receivedAmount: number;
  pledgedAmount: number;
  totalCommitted: number;
  activeClaimCount: number;
  displayStatus: "open" | "partly_funded" | "claimed" | "funded";
  totalClaimsCount: number;
}

export interface DashboardClaim {
  id: string;
  weddingId: string;
  goalId: string | null;
  goalTitleSnapshot: string;
  guestName: string;
  amount: number | null;
  message: string | null;
  method: "upi" | "cash" | string;
  status: "claimed" | "received" | "cancelled" | string;
  createdAt: string;
  confirmedAt: string | null;
  needsReview: boolean;
  expired?: boolean;
  effectiveStatus?: string;
}

export interface DashboardReceivedGift {
  id: string;
  weddingId: string;
  itemName: string;
  givenBy: string;
  note: string | null;
  createdAt: string;
}

export interface DashboardEvent {
  id: string;
  weddingId: string;
  time: string;
  title: string;
  location: string | null;
  eventDate?: string | null;
  venueAddress?: string | null;
  mapUrl?: string | null;
  dressCode?: string | null;
  description: string | null;
  icon: string;
  sortOrder: number;
}

export interface DashboardChecklistItem {
  id: string;
  weddingId: string;
  title: string;
  category: string;
  dueDate: string | null;
  completed: boolean;
  sortOrder: number;
}

export interface DashboardSong {
  id: string;
  weddingId: string;
  title: string;
  artist: string;
  requestedBy: string | null;
  votes: number;
}

export interface DashboardPayload {
  wedding: DashboardWedding;
  couple: {
    id: string;
    phone: string | null;
    email?: string | null;
  };
  goals: DashboardGoal[];
  claims: DashboardClaim[];
  receivedGifts: DashboardReceivedGift[];
  events?: DashboardEvent[];
  checklist?: DashboardChecklistItem[];
  songs?: DashboardSong[];
  summary: {
    totalReceived: number;
    totalPledged: number;
    activeClaimsCount: number;
    totalClaimsCount: number;
    needsReviewCount: number;
  };
}
