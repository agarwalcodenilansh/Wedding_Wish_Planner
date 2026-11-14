import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";

export const couples = pgTable("couples", {
  id: uuid("id").defaultRandom().primaryKey(),
  phone: text("phone").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const otpCodes = pgTable(
  "otp_codes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    phone: text("phone").notNull(),
    code: text("code").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
    used: boolean("used").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("otp_codes_phone_idx").on(table.phone)]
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
    upiId: text("upi_id").notNull(),
    upiQrImage: text("upi_qr_image"),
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
    method: text("method").notNull(), // 'upi' | 'cash'
    status: text("status").default("claimed").notNull(), // 'claimed' | 'received' | 'cancelled'
    guestIp: text("guest_ip"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    confirmedAt: timestamp("confirmed_at"),
  },
  (table) => [
    index("claims_wedding_idx").on(table.weddingId),
    index("claims_goal_idx").on(table.goalId),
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
    location: text("location"), // e.g. "Santa María Chapel"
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

export type Couple = typeof couples.$inferSelect;
export type Wedding = typeof weddings.$inferSelect;
export type Goal = typeof goals.$inferSelect;
export type Claim = typeof claims.$inferSelect;
export type ReceivedGift = typeof receivedGifts.$inferSelect;
export type WeddingEvent = typeof weddingEvents.$inferSelect;
export type WeddingChecklistItem = typeof weddingChecklist.$inferSelect;
export type WeddingSong = typeof weddingSongs.$inferSelect;
