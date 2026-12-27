# Sehnai wedding-cards teardown — for AreOne

**Date:** 27 Dec 2026 · **Method:** public pages only (no login), fetched 27 Dec 2026,
plus Nilansh's screenshot of the gallery. Short factual references only; no artwork
or copy reproduced. Anything not visible on a public page is marked **unverified**.

**Sources**

- Gallery: https://sehnai.com/wedding-cards (and `?tab=video`)
- Card detail example: https://sehnai.com/wedding-cards/image/245
- Video detail examples: linked from the video tab
- Guide: https://sehnai.com/blog/wedding-invitation-card
- WhatsApp guide: https://sehnai.com/blog/whatsapp-wedding-invitations
- Pricing / homepage: https://sehnai.com/pricing , https://sehnai.com/

**Corrections to our starting assumptions (important)**

1. **Hindi exists.** The guide says you can type in Hindi in the editor, publishes
   full Hindi card matter, and shows a "Haldi, in Hindi" design. "No Hindi" is
   **not** a gap we can claim. The beatable angle is Hindi-*first* / bilingual
   defaults, not Hindi presence.
2. **The card *is* connected to RSVP — but only inside Pro.** With Sehnai Pro
   (₹8,999 incl. GST/wedding) the card/video goes out on WhatsApp per guest with
   tap-to-RSVP into the guest list. The free/standalone card is just a PNG you
   share yourself. So the gap is: connection is paywalled behind the full
   ₹8,999 plan, RSVP is once-per-wedding (per prior teardown), and no shagun/
   registry link is surfaced anywhere on the card pages.
3. **Image cards currently look fully free, not "some free".** The fetched
   gallery listed **143 image cards and every one was labelled Free**. Their own
   guide still says "some free, paid from ₹99 + GST" — stale copy, a recent
   change, or paid designs hidden from the public list (**unverified** which).
   The paywall today sits on **video** designs and on **WhatsApp sending**.

---

## 1. Gallery structure

### Counts and layout

- **143 image cards** on the image tab, **7 video invites** on the video tab
  (`?tab=video`). Image and video are separate tabs, not one mixed grid.
- Headline (from screenshot): a "make it yours" framing, an **All events**
  filter, free preview, pay-when-editing messaging.
- Newest designs appear first (card IDs descend from 245 at the top), so the
  gallery doubles as a "recently added" feed. The tail is older, generically
  named cards ("Wedding invitation card", "Save the date" × several) — catalog
  hygiene visibly decays with age.
- Duplicate names exist (e.g. two "Mehndi Raat", two "Qawwali Night"), which
  suggests volume-first catalog building without a naming/dedup pass.
- Every card has its own indexable detail page (`/wedding-cards/image/<id>`,
  `/wedding-cards/video/<uuid>`) with Product JSON-LD (price, availability) —
  built for Google, not just for browsing.

### Categories / taxonomy

Two axes are encoded in the card metadata (visible in image alt text), even if
only one is clearly a UI filter:

- **By function/event** (the confirmed filter; guide: "filter by function, such
  as haldi, sangeet or reception"): Save the Date, Countdown, Engagement
  (incl. Mangni / Roka / Sagai naming), Haldi (incl. Mayun / Vatna naming),
  Mehndi, Sangeet (incl. Jaggo / Dholki / Qawwali naming), main wedding
  (Pheras / Nikah / Anand Karaj / Kalyanam / Laavan), Reception (incl. Walima).
  A few cards span two functions (e.g. Mehndi + Sangeet).
- **By tradition** (in metadata; whether it is a clickable filter is
  **unverified** from text fetch): Hindu, Muslim, Sikh, Christian, Jain.
  Coverage is visibly skewed — deep Muslim (Nikah/Walima/Mangni/Mayun) and Sikh
  (Jaggo/Vatna/Phulkari/Anand Karaj) ranges, solid Hindu core, thin Jain
  (~5) and Christian (~8) ranges (eyeball count from alt text, not audited).
- Regional depth beyond that (Marathi, Bengali, South Indian functions etc.)
  is discussed in their guide's religion/region table but is **not** evident
  in the card names themselves, apart from a few (Temple Kalyanam, Kerala
  Vows, Goan Arch, Dandiya).

### Free vs paid model

| Layer | Price (public) | Notes |
|---|---|---|
| Preview any design | Free | Repeated everywhere: "previewing is free" |
| Image cards (143) | **Free** (all labelled Free on 27 Dec fetch) | Guide copy contradicts: "free designs, or from ₹99 + GST" |
| Video invites (7) | ₹99 or ₹149 **+ GST**, "to edit this design" | One of the 7 shows only "Paid" in the gallery and ₹8,999 on its detail page — i.e. effectively Pro-only, and confusingly presented |
| WhatsApp sending + tap RSVP | Pro only | ₹8,999 incl. GST per wedding, opens every design |
| Sign-up | Free, but **required before editing** | Detail page CTA: "Customise this card" → "Free to sign up. Already have an account? You will log in on the next screen." |

So the real gates, in order: **account creation → (video only) micro-payment →
₹8,999 for sending/RSVP**. Downloading a free image card appears possible
without Pro (guide: download PNG and share it yourself).

### Preview and editor flow (as public pages describe it)

1. **Gallery → detail page.** Clicking a card opens its detail page: price/
   Free badge, one-line pitch, "Customise this card" CTA, and three bullets
   (edit words/names/photos; download or send on WhatsApp with Pro; Pro opens
   every design). The Pro upsell is on *every* detail page.
2. **Sign-up wall.** Editing requires an account. You cannot type your own
   names into a design anonymously first (**unverified** whether a sample-name
   preview with your names exists pre-signup; public pages don't show one).
3. **Image editor.** Per-line text boxes on the left, live card preview on the
   right; each line has its own box; drag text to reposition; Hindi typing
   supported; save to account and reopen later; export PNG.
4. **Video editor** (richer): click a line to edit, font/colour/size controls,
   per-line on-screen duration, upload photos/clips and place/animate them,
   upload your own song (MP3/M4A/WAV) with trim + volume, export MP4.
   Videos run **10–30 seconds** (the 7 listed: ~10.7s–27.6s, durations shown
   in the gallery). They warn users to check song rights before posting to
   Instagram.
5. **Send.** Self-share the file, or (Pro) per-guest WhatsApp message with the
   guest's name, card/video attached, Attending / Maybe / Can't-make-it tap
   replies landing in the guest list, reminders only to non-responders.

### Pricing signals

- Micro-price anchor: **₹99–₹149 + GST per design, once** — framed against
  print: their guide contrasts 200 printed cards at ₹40 = ₹8,000 with a digital
  design costing the same for 20 or 500 guests.
- Pro anchor repeated on every surface: **₹8,999 incl. GST, once per wedding**
  (struck-through ₹9,999), "opens every design", WhatsApp included, no credits.
- Single-design prices are shown **before GST**; Pro is GST-inclusive — a small
  inconsistency a careful buyer notices at checkout.

---

## 2. Design language observations

*(From Nilansh's screenshot, card names, alt text and the guide's style
examples — full visual audit of all 143 cards was not possible from text
fetch, so style claims are indicative, not exhaustive.)*

- **Naming formula:** `[colour / material / setting] + [ritual object or scene]
  + [event]` — e.g. Palace Path Reception, Burgundy Rose Walima, Charpai
  Mehndi, Checkered Dance Floor, Crimson Phulkari Anand Karaj, Disco Sangeet.
  Names sell a *scene*, are searchable, and instantly signal function +
  tradition. This is a system, not ad-hoc titles (except the generic tail).
- **Per-event theming is the organising idea.** Haldi = marigold/yellow,
  mehndi = henna/green/swings, sangeet = disco/spotlight/dance-floor energy,
  reception = palace/ballroom/marble formality, countdown/save-the-date =
  lanterns/hourglass/couple scenes. A couple is expected to pick *different*
  cards per function.
- **Style range** (their guide's own buckets): simple/minimal (plain ground,
  one illustration, phone-readable), illustrated scenes, royal Rajasthani
  (all functions on one card), destination (place does the work), photo
  countdown. Plus a "Couple face maker" card — personalised-illustration
  novelty.
- **Tradition-specific iconography** is handled through naming/motif choice
  (phulkari, kaleere, crescent, Mughal arch, church doors, lotus pichwai) —
  breadth across five traditions is itself the pitch.
- **No visible "suite".** Cards are singles; there is no public evidence of a
  matched set (same theme across haldi→reception) or of palette-matching to a
  couple's wedding colours (**unverified** inside the editor).
- Quality bar question: 143 designs at this pace, duplicate names and a
  generic-named tail suggest AI-assisted production with light curation.
  Whether individual cards have AI-art tells (hands, text, ritual errors)
  is **unverified** without a visual pass — worth one before we set our bar.

---

## 3. Funnel role: cards as acquisition for the ₹8,999 core

Cards are not a side feature; they are the top of Sehnai's funnel:

1. **SEO entry.** A long guide (format, English + Hindi matter, prices,
   religion/region table), a WhatsApp-invitations guide with copy-paste
   messages, and 150 indexable card detail pages capture "wedding card"
   searches — far higher volume than "guest management software".
2. **Free value, account capture.** Free preview → free image card, but editing
   requires sign-up. The account (and the wedding being created inside it) is
   the real conversion; the card is the bait that is genuinely useful.
3. **Micro-payment warm-up.** ₹99–₹149 video edits get a card on file and a
   first transaction at impulse price, before the ₹8,999 ask.
4. **The upsell is structural, not a banner.** The free card ends at a PNG.
   Everything a couple actually struggles with — sending to 300 guests by
   name, collecting RSVPs, reminders — is Pro. Every detail page says so.
   Homepage gives cards a "NEW" hero-adjacent section; the planner page uses
   cards as a client-facing sweetener.
5. **Price framing.** Print-cost comparison (₹8,000 for 200 cards) makes both
   ₹149 and ₹8,999 feel small; "paid once, guests free, no credits" removes
   the usual objections at the moment of the big ask.

Weakness in their funnel: the jump from ₹0/₹149 to ₹8,999 has **no middle
rung** — no paid "cards + sending" tier for couples who only want invites
done. And the sign-up wall sits *before* the first moment of personal value
(seeing your own names on the card).

---

## 4. What AreOne should ADOPT (patterns)

1. **Per-function cards, filterable by event** — with tradition as a second
   filter (make explicit what Sehnai only encodes in metadata).
2. **Scene-based naming system** — `[palette/motif] + [scene] + [event]`, in
   our own words; it makes a small catalog feel rich and is SEO-friendly.
3. **Free preview + free image cards; micro-priced video.** Match the market
   expectation Sehnai is setting (free / ₹99–149) rather than fighting it.
4. **Per-line structured editor** (boxes left, live preview right, drag to
   nudge) — no free-form design tool; elders and first-timers can use it.
5. **Guide-led SEO**: card format + English/Hindi matter + WhatsApp messages +
   print-vs-digital price framing, each linking into the gallery. (Original
   writing; do not copy theirs.)
6. **Detail page per design** with price, function, tradition, and the upsell
   to the full wedding product — plus Product structured data.
7. **Video invites 10–30s** with own-song upload and MP4 export; show duration
   in the gallery.
8. **Print-cost anchoring** in pricing copy, and "once, not per guest" framing.

## 5. What AreOne should BEAT (gaps, verified unless marked)

1. **No middle rung.** ₹0/₹149 → ₹8,999. AreOne can own the in-between:
   a paid invite pack (suite + video + WhatsApp sending + RSVP) well under a
   full guest-ops price. *(Pricing decision for Nilansh; see spec.)*
2. **Sign-up before personal value.** Let couples type names/date/venue and
   see *their* card before any account; ask for sign-up only to save/send.
3. **Card is a dead file unless you buy Pro.** Make the AreOne card a *live
   object* at every tier: QR/short-link on the card → per-function RSVP,
   shagun goal, map, dress code. If venue/time changes, the link updates even
   though the PNG doesn't. This is our USP (per-function RSVP + shagun with
   meaning) printed on the card itself.
4. **RSVP once-per-wedding** (prior teardown) vs our **per-function headcount**
   — the card for haldi should collect haldi answers, not a generic yes.
5. **Singles, no suite** (**unverified** in-editor). Offer a matched set: one
   theme family across save-the-date → haldi → mehndi → sangeet → wedding →
   reception, in AreOne maroon `#5C0A1E` / antique gold `#C9A227` / ivory and
   other palettes. "Poora set, ek theme" is a story Sehnai's grid can't tell.
6. **Hindi present but not first.** Default bilingual card (Devanagari +
   English), Hinglish option, elder-readable type sizes, and structured
   Hindi matter fields (hosts, विनीत/दर्शनाभिलाषी lines) instead of free
   typing. Regional languages beyond Hindi: **unverified** for Sehnai —
   check before claiming.
7. **Catalog bloat over curation.** 143 cards, duplicates, generic tail, thin
   Jain/Christian ranges. Beat with 24–36 excellent cards, zero duplicates,
   deliberate tradition coverage, and a visible quality bar.
8. **Confusing price presentation.** "Paid" video that is really ₹8,999,
   before-GST micro-prices vs GST-inclusive Pro, guide copy contradicting the
   gallery. AreOne: one price, GST included, same number everywhere.
9. **No family-side versions.** Ladkiwale/ladkewale host lines, side-specific
   function lists (only functions that guest is invited to) — aligns with our
   family-side privacy USP; not evidenced on Sehnai card pages.
10. **No shagun on the card.** Registry exists in Pro but never appears in the
    card flow. AreOne card → shagun goal with duplicate-prevention is a
    differentiator no card page of theirs answers.

---

## 6. Concrete AreOne card-system spec (recommendation)

### Catalog (v1)

- **24–36 image designs**, organised as **6 theme suites × 5–6 functions**
  (Save the Date, Haldi, Mehndi, Sangeet, Wedding, Reception) + Countdown.
  Suites first, singles second. Each suite in 2–3 palette variants; house
  suite in maroon/gold/ivory.
- **3–5 video invites** (15–25s), one per suite hero, own-song upload.
- Tradition coverage by design brief, not by volume: Hindu, Muslim, Sikh,
  Christian, Jain variants of the wedding/reception cards at minimum;
  function naming localised per tradition (Walima, Anand Karaj, Nikah,
  Kalyanam…) in filters and titles.
- Naming: our own scene names; never reuse Sehnai's name combinations.

### Data model

- `CardTemplate`: id, slug, suite_id, events[], traditions[], languages[],
  palette, price_tier (free / video-paid / pack), field_schema (ordered lines
  with role: opening, hosts, invitation, couple, other_family, datetime,
  venue, functions, rsvp, footer), art layers (background, motif, frame —
  **no baked-in text in artwork**), font pair (display + Devanagari).
- `CardInstance`: wedding_id, event_id (nullable for all-functions card),
  template_id, field values **auto-filled from the wedding/event records**
  (no retyping names/venues), language mode (EN / HI / bilingual / Hinglish),
  side (bride / groom / joint), live-link token, render outputs
  (PNG 1080×1350 + 1080×1920 story, print PDF A5 with bleed, OG image).
- Live link resolves to guest page: per-function RSVP, shagun goal, map,
  dress code, add-to-calendar. QR rendered onto card footer (optional toggle).

### Editor UX

- **No sign-up to personalise.** Type names/date → instant preview (state in
  browser); sign-up only to save, download pack, or send.
- Structured fields with Hindi/English matter presets (formal bride-side,
  formal groom-side, couple-simple, short video line); one-tap language
  switch reflows the same fields.
- Drag-to-nudge + size controls per line; safe-area guides; elder-readability
  check (minimum type size warning).
- One wedding record feeds every card in the suite: change venue once, all
  cards + live links update; re-render is one tap.

### Pricing / funnel (to decide, recommended test)

- Image cards: **free** (match market). Video: **₹149 incl. GST** standalone.
- **Invite Pack** (the missing middle rung): full suite + video + WhatsApp
  sending + per-function RSVP + shagun link, priced as a wedge below full
  guest-ops — test ₹999–₹1,499 incl. GST per wedding. Credited toward the
  full AreOne plan if upgraded.
- Every price GST-inclusive, identical on gallery, detail, checkout.

### SEO / acquisition

- Gallery + per-design pages + original guides (format, Hindi/English matter,
  WhatsApp messages, print vs digital) — written from scratch.
- Free tools cross-linked (itinerary, guest list) only after cards convert;
  don't dilute v1.

### Quality gates

- Ritual-accuracy review per tradition before publish (motifs, opening lines,
  function names); a named reviewer or community check, logged.
- AI-art inspection checklist: hands/faces, jewellery, text-like artefacts,
  symmetry, print-resolution upscale; reject, don't patch.
- Phone test: readable at WhatsApp thumbnail size; parents-can-read-it test.

---

## 7. Risks

- **Copyright / trade dress.** Original artwork only. Do not copy Sehnai's
  designs, layouts, name combinations, guide text or matter examples. Scene
  naming as a *pattern* is fine; their specific names are not. Keep a
  provenance log per template (prompt/tool or illustrator, date, licence).
- **AI-art quality bar.** Sehnai's volume play (143) sets a breadth bar we
  should not chase; our risk is the opposite — a small catalog must look
  *premium* (maroon/gold/ivory, "shagun with meaning") or free looks cheap.
  Budget human curation time per design; AI generates options, humans pick.
- **Religious sensitivity.** Wrong motif/opening line for a tradition is a
  trust-ending screenshot. Slower, reviewed coverage beats fast breadth.
- **Music rights (video).** User-uploaded songs: warn on Instagram/WhatsApp
  reuse like Sehnai does; offer a small library of licensed/original tracks.
- **Font licences.** Devanagari display fonts especially — verify commercial
  licence before embedding in renders.
- **Price-expectation risk.** If Sehnai has truly made all image cards free,
  charging for image cards is dead on arrival; monetise suite/video/sending.
- **Unverified items to check in a logged-in/browser pass later:** religion
  filter in UI, in-editor suite/palette options, whether paid image designs
  exist behind sign-up, watermark on free downloads, regional-language
  support beyond Hindi, visual AI-art quality across the 143.
