import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const couples = pgTable("couples", {
  id: uuid("id").defaultRandom().primaryKey(),
  // Auth identity: a couple signs in by phone OR email (Sprint 3).
  // At least one is always set (enforced in the auth routes); each is
  // unique when present. Existing phone couples are untouched.
  phone: text("phone").unique(),
  email: text("email").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const otpCodes = pgTable(
  "otp_codes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    // Legacy phone column (kept for existing rows); new codes key on
    // `identifier` + `channel` so email OTP shares the same table,
    // attempt caps, expiry and invalidation rules.
    phone: text("phone"),
    identifier: text("identifier"),
    channel: text("channel").default("phone").notNull(), // 'phone' | 'email'
    code: text("code").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    used: boolean("used").default(false).notNull(),
    // Failed verify attempts against this code; invalidated at the cap.
    attempts: integer("attempts").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("otp_codes_phone_idx").on(table.phone),
    index("otp_codes_identifier_idx").on(table.identifier),
  ]
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    token: text("token").notNull().unique(),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("sessions_token_idx").on(table.token)]
);

export const weddings = pgTable(
  "weddings",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    coupleId: uuid("couple_id")
      .notNull()
      .references(() => couples.id, { onDelete: "cascade" }),
    slug: text("slug").notNull().unique(),
    partner1Name: text("partner_1_name").notNull(),
    partner2Name: text("partner_2_name").notNull(),
    weddingDate: text("wedding_date").notNull(),
    story: text("story").notNull(),
    coverImage: text("cover_image"),
    photos: text("photos"), // JSON array of image URLs; first photo is the cover
    // Money (Sprint 3): currency for every amount on this wedding;
    // payment rails are all optional — UPI for India, a PayPal /
    // payment link and/or bank details text anywhere else. A couple
    // with none of them can still publish (guests gift in person).
    currency: text("currency").default("INR").notNull(),
    timezone: text("timezone").default("Asia/Kolkata").notNull(),
    upiId: text("upi_id"),
    upiQrImage: text("upi_qr_image"),
    paymentLink: text("payment_link"),
    bankDetails: text("bank_details"),
    showNames: boolean("show_names").default(false).notNull(),
    showAmounts: boolean("show_amounts").default(false).notNull(),
    allowAnonymous: boolean("allow_anonymous").default(false).notNull(),
    isPaused: boolean("is_paused").default(false).notNull(),
    language: text("language").default("en").notNull(),
    hashtag: text("hashtag"),
    venueName: text("venue_name"),
    venueAddress: text("venue_address"),
    spotifyUrl: text("spotify_url"),
    driveUrl: text("drive_url"),
    showPlaylist: boolean("show_playlist").default(true).notNull(),
    // Invitation card template id (src/lib/card-templates.ts). Nullable:
    // app layer defaults to the global minimal B/W design when null.
    cardTemplateId: text("card_template_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("weddings_couple_idx").on(table.coupleId),
    index("weddings_slug_idx").on(table.slug),
  ]
);

export const goals = pgTable(
  "goals",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id")
      .notNull()
      .references(() => weddings.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull(),
    image: text("image"),
    type: text("type").notNull(), // 'contribution' | 'item' | 'open'
    targetAmount: integer("target_amount"),
    allowOverfund: boolean("allow_overfund").default(false).notNull(),
    status: text("status").default("open").notNull(), // 'open' | 'funded' | 'hidden' | 'deleted'
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("goals_wedding_idx").on(table.weddingId)]
);

export const claims = pgTable(
  "claims",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id")
      .notNull()
      .references(() => weddings.id, { onDelete: "cascade" }),
    goalId: uuid("goal_id").references(() => goals.id, {
      onDelete: "set null",
    }),
    goalTitleSnapshot: text("goal_title_snapshot").notNull(),
    guestName: text("guest_name").notNull(),
    amount: integer("amount"),
    message: text("message"),
    method: text("method").notNull(), // 'upi' | 'payment_link' | 'bank' | 'cash'
    status: text("status").default("claimed").notNull(), // 'claimed' | 'received' | 'cancelled'
    guestIp: text("guest_ip"),
    // Hash of the one-time token handed to the guest at claim time so
    // they (and only they) can cancel their own unpaid pledge.
    cancelTokenHash: text("cancel_token_hash"),
    // Client-generated key: a retried/double-tapped submit returns the
    // original claim instead of creating a duplicate.
    idempotencyKey: text("idempotency_key"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    confirmedAt: timestamp("confirmed_at"),
  },
  (table) => [
    index("claims_wedding_idx").on(table.weddingId),
    index("claims_goal_idx").on(table.goalId),
    uniqueIndex("claims_idempotency_key_idx").on(table.idempotencyKey),
  ]
);

export const receivedGifts = pgTable(
  "received_gifts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id")
      .notNull()
      .references(() => weddings.id, { onDelete: "cascade" }),
    itemName: text("item_name").notNull(),
    givenBy: text("given_by").notNull(),
    note: text("note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("received_gifts_wedding_idx").on(table.weddingId)]
);

export const weddingEvents = pgTable(
  "wedding_events",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id")
      .notNull()
      .references(() => weddings.id, { onDelete: "cascade" }),
    time: text("time").notNull(), // e.g. "16:00"
    title: text("title").notNull(), // e.g. "Ceremony"
    // Multi-day functions (haldi/mehndi/sangeet/...): nullable for
    // backward compatibility with single-day timelines.
    eventDate: text("event_date"), // e.g. "2027-02-14"
    location: text("location"), // e.g. "Shree Vatika Lawns"
    venueAddress: text("venue_address"),
    mapUrl: text("map_url"),
    dressCode: text("dress_code"),
    description: text("description"),
    icon: text("icon").default("ceremony").notNull(), // 'arrival' | 'ceremony' | 'toast' | 'dinner' | 'party' | 'music'
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("wedding_events_wedding_idx").on(table.weddingId)]
);

export const weddingChecklist = pgTable(
  "wedding_checklist",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id")
      .notNull()
      .references(() => weddings.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    category: text("category").default("general").notNull(), // 'venue' | 'attire' | 'vendor' | 'ceremony' | 'music' | 'invites'
    dueDate: text("dueDate"),
    completed: boolean("completed").default(false).notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("wedding_checklist_wedding_idx").on(table.weddingId)]
);

export const weddingSongs = pgTable(
  "wedding_songs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id")
      .notNull()
      .references(() => weddings.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    artist: text("artist").notNull(),
    requestedBy: text("requested_by"),
    votes: integer("votes").default(1).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("wedding_songs_wedding_idx").on(table.weddingId)]
);


export const guests = pgTable(
  "guests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    weddingId: uuid("wedding_id")
      .notNull()
      .references(() => weddings.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone"), // normalized E.164 (+<country>...) when known
    // 'bride' = partner 1's side, 'groom' = partner 2's side; only
    // ever labelled with partner names (src/lib/cultural.ts).
    side: text("side").default("both").notNull(),
    relation: text("relation"), // e.g. "Mamaji", "College friends"
    groupName: text("group_name"), // e.g. "Sharma family"
    partySize: integer("party_size").default(1).notNull(), // invited headcount incl. plus-ones
    diet: text("diet"), // DIET_OPTIONS value (veg/vegan/halal/kosher/...) | free text
    notes: text("notes"),
    // Personal invite link token: guest RSVPs without OTP/login.
    // Treat like a password for this guest's RSVP only.
    inviteToken: text("invite_token").notNull().unique(),
    whatsappOptIn: boolean("whatsapp_opt_in").default(false).notNull(),
    whatsappOptInAt: timestamp("whatsapp_opt_in_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("guests_wedding_idx").on(table.weddingId),
    index("guests_wedding_side_idx").on(table.weddingId, table.side),
    index("guests_invite_token_idx").on(table.inviteToken),
  ]
);

export const guestEventRsvps = pgTable(
  "guest_event_rsvps",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    guestId: uuid("guest_id")
      .notNull()
      .references(() => guests.id, { onDelete: "cascade" }),
    eventId: uuid("event_id")
      .notNull()
      .references(() => weddingEvents.id, { onDelete: "cascade" }),
    status: text("status").default("maybe").notNull(), // 'yes' | 'no' | 'maybe'
    partyCount: integer("party_count").default(1).notNull(), // attending headcount for this function
    mealPreference: text("meal_preference"),
    respondedAt: timestamp("responded_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("guest_event_rsvps_guest_event_idx").on(table.guestId, table.eventId),
    index("guest_event_rsvps_event_idx").on(table.eventId),
  ]
);

export type Couple = typeof couples.$inferSelect;
export type Wedding = typeof weddings.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type Claim = typeof claims.$inferSelect;
export type ReceivedGift = typeof receivedGifts.$inferSelect;
export type WeddingEvent = typeof weddingEvents.$inferSelect;
export type WeddingChecklistItem = typeof weddingChecklist.$inferSelect;
export type WeddingSong = typeof weddingSongs.$inferSelect;
export type Guest = typeof guests.$inferSelect;
export type GuestEventRsvp = typeof guestEventRsvps.$inferSelect;
