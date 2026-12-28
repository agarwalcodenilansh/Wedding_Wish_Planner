import type { SupportedLang } from "@/lib/i18n";

/**
 * Homepage copy catalog. English is the global default; Hindi is a
 * first-class locale (?lang=hi) keeping every Hinglish line that
 * made the original homepage warm. Sprint 3 deepens this into a
 * full i18n foundation (locale routing, per-guest language).
 */
export interface HomeCopy {
  lang: SupportedLang;
  brandTagline: string;
  nav: { features: string; cards: string; pricing: string; faq: string; demo: string };
  ctaStart: string;
  ctaDashboard: string;
  ctaContinueSetup: string;
  heroEyebrow: string;
  heroTitleA: string;
  heroTitleB: string;
  heroBody: string;
  heroDemo: string;
  heroChecks: string[];
  trustBadges: string[];
  collageEyebrow: string;
  collageTitleA: string;
  collageTitleB: string;
  collageBody: string;
  problemEyebrow: string;
  problemTitleA: string;
  problemTitleB: string;
  problems: Array<{ title: string; body: string }>;
  storyEyebrow: string;
  storyTitleA: string;
  storyTitleB: string;
  storyBody: string;
  storyChapterLabel: string;
  chapters: Array<{ title: string; body: string; widgetTitle: string; widgetBody: string }>;
  scrollCard: {
    eyebrow: string; titleA: string; titleB: string; body: string;
    steps: Array<{ title: string; body: string }>;
    together: string; names: string; date: string; venue: string;
    functions: string[]; rsvp: string[]; goal: string; goalAmount: string;
    complete: string; example: string;
  };
  featuresEyebrow: string;
  featuresTitleA: string;
  featuresTitleB: string;
  features: Array<{ title: string; body: string }>;
  stepsEyebrow: string;
  stepsTitleA: string;
  stepsTitleB: string;
  steps: Array<{ title: string; body: string }>;
  cardsEyebrow: string;
  cardsTitleA: string;
  cardsTitleB: string;
  cardsBody: string;
  cardsCta: string;
  whoTitleA: string;
  whoTitleB: string;
  coupleTitle: string;
  coupleBody: string;
  couplePoints: string[];
  plannerTitle: string;
  plannerSoon: string;
  plannerBody: string;
  plannerPoints: string[];
  plannerCta: string;
  pricingEyebrow: string;
  pricingTitleA: string;
  pricingTitleB: string;
  pricingBody: string;
  pricingCta: string;
  pricingCardTitle: string;
  pricingPoints: string[];
  pricingNote: string;
  faqEyebrow: string;
  faqTitleA: string;
  faqTitleB: string;
  faqs: Array<{ q: string; a: string }>;
  finalTitleA: string;
  finalTitleB: string;
  finalBody: string;
  finalDemo: string;
  footerBody: string;
  footerNote: string;
  mock: {
    groupName: string;
    invite: string;
    reply: string;
    replyMeta: string;
    reminder: string;
    headcount: string;
    example: string;
    rows: Array<[string, string]>;
    food: string;
  };
}

export const HOME_COPY: Record<SupportedLang, HomeCopy> = {
  en: {
    lang: "en",
    brandTagline: "Gifts with meaning",
    nav: { features: "Features", cards: "Wedding Cards", pricing: "Pricing", faq: "FAQ", demo: "Demo" },
    ctaStart: "Start your wedding",
    ctaDashboard: "Open your dashboard",
    ctaContinueSetup: "Continue setup",
    heroEyebrow: "Guest list + RSVP + Cards + Gifts",
    heroTitleA: "A hundred wedding group chats,",
    heroTitleB: "now in one place.",
    heroBody:
      "AreOne holds the whole wedding on one link — guest list, a separate RSVP for every celebration, beautiful invitation cards, and gifts that go directly to you. Guests download nothing and log into nothing. They open the link and say yes.",
    heroDemo: "See the demo",
    heroChecks: ["Set up in 2 minutes", "Free card preview", "0% cut on gifts"],
    trustBadges: [
      "Ready for pilot weddings",
      "0% cut on gifts",
      "No app for guests",
      "English & Hindi",
      "₹ $ £ AED currencies",
    ],
    collageEyebrow: "Every little detail, one beautiful beginning",
    collageTitleA: "More than a wedding,",
    collageTitleB: "a lifetime of memories begins here.",
    collageBody:
      "From the first invitation to the last dance — every moment, every photo, everyone you love, in one place. Touch a photo and watch it turn to colour.",
    problemEyebrow: "The problem",
    problemTitleA: "A wedding is for joy.",
    problemTitleB: "Managing lists should not be the job.",
    problems: [
      {
        title: "100 group chats, zero clarity",
        body: "One chat for the haldi, one for the sangeet, one for forwards. Who is actually coming, and when? Nobody knows for sure — and a week before the wedding, the phone never stops.",
      },
      {
        title: "Two mixer-grinders, one kitchen",
        body: "Gifting without a list means duplicates. Three relatives bring what you already own, and the thing you truly needed never arrives.",
      },
      {
        title: "Catering by guesswork",
        body: "The caterer asks: how many people? The answer is a guess. Then food runs short, or a hundred plates are wasted — dietary needs guessed too.",
      },
    ],
    storyEyebrow: "Scroll, and the wedding unfolds",
    storyTitleA: "From first blessing to reception,",
    storyTitleB: "every moment is a chapter.",
    storyBody:
      "Scroll down — as the wedding days pass, AreOne quietly keeps every celebration organised.",
    storyChapterLabel: "Chapter",
    chapters: [
      { title: "It begins with a blessing", body: "The lamp is lit, the family gathers. First, your wedding page is created on AreOne — names, dates and every celebration in one place, so every guest sees the same true details.", widgetTitle: "Wedding page ready", widgetBody: "14/02/2027 · 5 celebrations · one link" },
      { title: "Haldi, in full colour", body: "How many are coming to the haldi? Guests answer separately for every event on their personal link — haldi headcount apart from sangeet. Guesswork ends; real numbers begin.", widgetTitle: "Haldi RSVP", widgetBody: "86 confirmed · 34 families to reply" },
      { title: "Mehndi and its colours", body: "The same calm on mehndi day — who is coming from which side, who needs Jain or vegetarian food, all known in advance. Each side's details stay private.", widgetTitle: "Food count", widgetBody: "64 veg · 24 Jain · 12 no onion-garlic" },
      { title: "Sangeet night", body: "Before the event, guests get a reminder with the time, venue and map — only those who asked for one. No spam, no hundred group chats. (Automatic reminders coming soon.)", widgetTitle: "WhatsApp reminder", widgetBody: "Sangeet tonight at 7, Shree Vatika Lawns. Map is on this link." },
      { title: "Vows and garlands", body: "The big day arrives. Guests already have the card, time and map, so the “where do we come?” calls never happen. You live the wedding; AreOne holds the list.", widgetTitle: "Wedding headcount", widgetBody: "248 confirmed — the caterer got a real number." },
      { title: "Gifts, with meaning", body: "No more duplicate gifts. You list your dreams — honeymoon, first home — and guests send gifts directly to you. 0% cut; we never touch the money.", widgetTitle: "Gift goal", widgetBody: "Honeymoon fund · direct · 0% cut · no duplicates" },
      { title: "Reception and memories", body: "The last night, a shower of petals, and everyone's photos in one place. The wedding ends, but the story stays — exactly as you lived it.", widgetTitle: "Memories", widgetBody: "Photos, RSVP and gifts — all on one link." },
    ],
    scrollCard: {
      eyebrow: "Scroll — watch the card complete itself",
      titleA: "Guests are happy.",
      titleB: "Nobody is hustling.",
      body: "Keep scrolling. Name by name, celebration by celebration, the invitation card completes itself — while everyone simply enjoys the wedding.",
      steps: [
        { title: "Two names, one beginning", body: "The couple creates the wedding once. No spreadsheets, no scattered chats — one beautiful page begins." },
        { title: "The date appears", body: "Every guest sees the same true date and countdown, in their own language." },
        { title: "The venue finds everyone", body: "Address and map travel with the card. The \u201cwhere do we come?\u201d calls never happen." },
        { title: "Every celebration, listed", body: "Haldi, sangeet, ceremony, reception — each function with its own time and place." },
        { title: "RSVPs tick themselves in", body: "Guests answer per celebration on one personal link. Real headcounts, zero chasing." },
        { title: "Gifts fill a dream", body: "Shagun goals fill up directly — no duplicates, 0% cut, money straight to the couple." },
        { title: "The card is complete", body: "Invitation, RSVP and gifts on one live link. The guests dance; AreOne holds the list." },
      ],
      together: "Together with their families",
      names: "Aarav & Diya",
      date: "Saturday, 14 February 2027",
      venue: "The Tamarind Tree, Bengaluru",
      functions: ["Haldi · Thu 11 Feb", "Sangeet · Fri 12 Feb", "Ceremony · Sat 14 Feb", "Reception · Sun 15 Feb"],
      rsvp: ["Haldi ✓ 86", "Sangeet ✓ 142", "Ceremony ✓ 248"],
      goal: "Honeymoon fund",
      goalAmount: "₹1,02,000 of ₹1,50,000",
      complete: "Invitation complete — see you there!",
      example: "Example card",
    },
    featuresEyebrow: "Everything, in one place",
    featuresTitleA: "One link.",
    featuresTitleB: "The whole wedding, handled.",
    features: [
      { title: "RSVP for every celebration", body: "Haldi, mehndi, sangeet, ceremony, reception — guests answer yes or no for each event, with how many are coming. This is AreOne's superpower." },
      { title: "Guest list, one clean place", body: "Who is from which side, how many are coming, what they eat — one clean list, no spreadsheet chaos. Travel and pickup details coming soon." },
      { title: "WhatsApp reminders — coming soon", body: "Guest opt-in is recorded today. Automatic WhatsApp reminders are being built — when they launch, only guests who said yes get a gentle nudge. No spam." },
      { title: "Invitation card gallery", body: "A design for every celebration and every style — editorial black-and-white to marigold haldi. The card is live: change the design, the link stays." },
      { title: "Gift goals, paid directly", body: "Honeymoon, first home — list your dreams. Guests send gifts straight to you — UPI in India, PayPal/payment link or bank transfer anywhere else, in your currency. 0% cut; we never touch the money." },
      { title: "No-login guest experience", body: "Grandmother needs no OTP. Open the personal link, tap the big button, done — in English and Hindi." },
      { title: "Privacy, side by side", body: "Each side's guest list stays separate, and you decide whether names or amounts show on the guest page." },
      { title: "Photos and memories", body: "Guests share their photos in one place — no hunting through fifty chats after the wedding." },
    ],
    stepsEyebrow: "How it works",
    stepsTitleA: "Three steps.",
    stepsTitleB: "That is all.",
    steps: [
      { title: "Create your wedding", body: "Names, dates, celebrations and a card design. Two minutes, and no card payment to begin." },
      { title: "Send the guest links", body: "Each guest gets a personal link on WhatsApp. No app, no OTP — open the link, answer." },
      { title: "Everything updates itself", body: "RSVPs, per-event headcounts and gifts update on your dashboard on their own. You enjoy the wedding." },
    ],
    cardsEyebrow: "Invitation Cards",
    cardsTitleA: "A card for every celebration —",
    cardsTitleB: "preview is free.",
    cardsBody:
      "Choose a design and that card becomes the live wedding page your guests open — RSVP and gifts attached.",
    cardsCta: "See all designs",
    whoTitleA: "Who are you?",
    whoTitleB: "Take your path.",
    coupleTitle: "For couples",
    coupleBody:
      "Create your wedding page — guest list, RSVP for every celebration, card design and gift goals. One link for family; a real headcount and peace of mind for you.",
    couplePoints: ["Set up in 2 minutes", "No app or OTP for guests", "0% cut on gifts"],
    plannerTitle: "For wedding planners",
    plannerSoon: "Coming soon",
    plannerBody:
      "Guests, RSVPs and headcounts across many weddings on one dashboard — this planner view is being built now, with pilot planners, so caterers get real numbers instead of guesses.",
    plannerPoints: [
      "Many weddings, one dashboard (coming soon)",
      "Per-event headcount, live today",
      "Travel / pickup details (coming soon)",
      "Direct line during the pilot",
    ],
    plannerCta: "Talk to us about the pilot",
    pricingEyebrow: "Pricing",
    pricingTitleA: "One wedding, one clear price.",
    pricingTitleB: "Coming soon.",
    pricingBody:
      "We are perfecting AreOne with pilot weddings, so final pricing is not announced yet. Pilot couples get early access — and gifts always carry a 0% cut. That promise is firm.",
    pricingCta: "Start with early access",
    pricingCardTitle: "Per-wedding plan includes",
    pricingPoints: [
      "Guest list + RSVP for every celebration",
      "Invitation card designs + live wedding page",
      "Per-event headcount (travel / pickup coming soon)",
      "WhatsApp reminders — coming soon (guest opt-in)",
      "Gift goals — paid directly, 0% cut",
      "English + Hindi guest experience",
    ],
    pricingNote:
      "Pilot pricing is coming soon. Until then, explore the demo and start building your wedding page.",
    faqEyebrow: "Questions",
    faqTitleA: "Everything on your mind,",
    faqTitleB: "asked here.",
    faqs: [
      { q: "Do guests need to download an app?", a: "Not at all. Each guest gets a personal link — tap it in WhatsApp, the page opens, tap yes or no, done. No app, no OTP, no password." },
      { q: "How does per-event RSVP work?", a: "The guest's link shows every celebration separately — haldi, mehndi, sangeet, ceremony, reception. For each, they can say yes, no or maybe, and how many people are coming. You get a real headcount for every event." },
      { q: "Where does gift money go?", a: "Straight to the couple — by UPI, payment link or bank transfer, whichever the couple set up, in their currency (₹, $, £, AED…). AreOne never holds money and takes a 0% cut — what a guest sends is what you receive, in full." },
      { q: "Does it work in Hindi?", a: "Yes — the guest page is in Hindi and English, with large, clear buttons. Elders can RSVP without anyone's help." },
      { q: "Is my data safe?", a: "Guest lists and RSVPs are visible only to the couple. Each guest link is personal, and each side's details can be kept separate. We do not sell your data. See the Privacy page for details." },
      { q: "What is there for wedding planners?", a: "A multi-wedding planner dashboard is being built (coming soon). During the pilot, planners can run weddings one by one on AreOne with us — start the conversation from the planner section above." },
    ],
    finalTitleA: "See a sample wedding first,",
    finalTitleB: "then create yours.",
    finalBody:
      "In the demo wedding, the card, celebrations and gifts are all live — exactly as your guests will see them.",
    finalDemo: "See the sample wedding",
    footerBody:
      "Guest list, RSVP, invitation cards and gifts — for weddings everywhere, in one place. Gifts go directly to the couple, 0% cut.",
    footerNote: "AreOne is in its pilot phase — pricing will be announced soon. Questions? Talk to us on Instagram:",
    mock: {
      groupName: "Aarav & Diya's Wedding",
      invite: "Hello! You are invited to Aarav and Diya's wedding. Tap below and tell us — which celebrations will you join?",
      reply: "Yes, we are coming!",
      replyMeta: "4 people · Food: Jain",
      reminder: "Thank you! The sangeet is tomorrow at 7 pm, Shree Vatika Lawns. Map and timings are on this link.",
      headcount: "Headcount",
      example: "example",
      rows: [["Haldi", "86 people"], ["Sangeet", "142 people"], ["Reception", "210 people"]],
      food: "Food: 160 veg · 38 Jain · 12 non-veg — a real number for the caterer.",
    },
  },
  hi: {
    lang: "hi",
    brandTagline: "Shagun with meaning",
    nav: { features: "Features", cards: "Wedding Cards", pricing: "Pricing", faq: "FAQ", demo: "Demo" },
    ctaStart: "Apni shaadi shuru karo",
    ctaDashboard: "Open your dashboard",
    ctaContinueSetup: "Continue setup",
    heroEyebrow: "॥ शुभ विवाह ॥ · Guest list + RSVP + Cards + Shagun",
    heroTitleA: "Shaadi ke 100 WhatsApp groups,",
    heroTitleB: "ab ek jagah.",
    heroBody:
      "AreOne me poori shaadi ek link par hai — guest list, har function ka alag RSVP, khoobsurat invitation cards aur shagun seedha aapke UPI par. Guest ko app download nahi karna, OTP nahi bharna. Bas link kholo, haan bolo.",
    heroDemo: "Demo dekho",
    heroChecks: ["2 minute me shuru", "Card preview free", "0% cut on shagun"],
    trustBadges: [
      "Pilot weddings ke liye taiyaar",
      "0% cut on shagun",
      "Guest ko app download nahi karna",
      "Hindi me asaan",
    ],
    collageEyebrow: "Every little detail, one beautiful beginning",
    collageTitleA: "More than a wedding,",
    collageTitleB: "a lifetime of memories begins here.",
    collageBody:
      "From the first invitation to the last dance — har pal, har photo, har rishtedaar, ek hi jagah. Photo par touch karo, rang aa jayega.",
    problemEyebrow: "Problem pehchano",
    problemTitleA: "Shaadi khushi ka kaam hai.",
    problemTitleB: "List sambhalna nahi hona chahiye.",
    problems: [
      { title: "100 WhatsApp groups, zero clarity", body: "Haldi ka group alag, sangeet ka alag, mama ji ka forward alag. Kaun aa raha hai, kab aa raha hai — kisi ko pakka nahi pata. Shaadi se ek hafta pehle phone bajna band hi nahi hota." },
      { title: "Do mixer grinder, ek hi kitchen", body: "Bina list ke shagun matlab duplicate gifts. Teen rishtedaar wahi cheez le aate hain jo pehle se ghar me hai — aur jo sach me chahiye tha, woh reh jaata hai." },
      { title: "Khana guess pe, plate count andhere me", body: "Caterer poochta hai: kitne log? Jawab hota hai andaza. Phir ya khana kam padta hai, ya 100 plate waste. Jain, veg, bina lahsun-pyaaz — ye sab bhi guess hi hota hai." },
    ],
    storyEyebrow: "Scroll karo, shaadi aage badhegi",
    storyTitleA: "Puja se reception tak,",
    storyTitleB: "har pal ek kahaani.",
    storyBody:
      "Neeche scroll karte jao — jaise shaadi ke din beet-te hain, waise hi AreOne har karyakram ko sambhalta jaata hai.",
    storyChapterLabel: "Adhyay",
    chapters: [
      { title: "Puja se shuruaat", body: "Ghar me diya jala, parivaar jud gaya. AreOne par sabse pehle shaadi ka page banta hai — naam, taareekh aur saare karyakram ek jagah, taaki har rishtedaar ko wahi jaankari mile jo sahi hai.", widgetTitle: "Shaadi page taiyaar", widgetBody: "14/02/2027 · 5 karyakram · ek hi link" },
      { title: "Haldi ki dhoom", body: "Haldi me kitne log aayenge? Guest apne link par har function ke liye alag haan bolta hai — haldi ka headcount alag, sangeet ka alag. Khana aur jagah ka andaza khatam, pakka number shuru.", widgetTitle: "Haldi RSVP", widgetBody: "86 pakke · 34 parivaar ka jawab baaki" },
      { title: "Mehndi ka rang", body: "Mehndi wale din bhi wahi sukoon — kis side se kaun aa raha hai, khana jain chahiye ya veg, sab pehle se pata. Ladkiwale aur ladkewale ki jaankari alag-alag surakshit rehti hai.", widgetTitle: "Khana count", widgetBody: "64 veg · 24 jain · 12 bina lahsun-pyaaz" },
      { title: "Sangeet ki raat", body: "Function se pehle guest ko WhatsApp par yaad aa jaati hai — samay, jagah, map. Sirf unhe jinhone khud haan kaha ho. Koi spam nahi, koi 100 groups nahi. (Automatic reminders jald aa rahe hain.)", widgetTitle: "WhatsApp reminder", widgetBody: "Sangeet aaj shaam 7 baje, Shree Vatika Lawns. Map yahi link par hai." },
      { title: "Pheras aur jaimala", body: "Bada din aa gaya. Guest ke paas card, samay aur map pehle se hai, isliye phone par “kaha aana hai?” wale sawaal nahi aate. Aap bas shaadi jiyo, list AreOne sambhalta hai.", widgetTitle: "Shaadi ka headcount", widgetBody: "248 log pakke — caterer ko guess nahi, pakka number gaya." },
      { title: "Shagun, matlab ke saath", body: "Do mixer grinder wali galti dobara nahi. Couple apne sapne list karta hai — honeymoon, pehla ghar — aur guest shagun seedha couple ke UPI par bhejta hai. 0% cut, hum paisa chhoote bhi nahi.", widgetTitle: "Shagun goal", widgetBody: "Honeymoon fund · seedha UPI · 0% cut · duplicate nahi" },
      { title: "Reception aur yaadein", body: "Aakhri raat, phoolon ki baarish aur sabki photos ek jagah. Shaadi khatam ho jaati hai, par kahaani reh jaati hai — bilkul waise jaise aapne jee thi.", widgetTitle: "Yaadein", widgetBody: "Photos, RSVP aur shagun — sab ek link par." },
    ],
    scrollCard: {
      eyebrow: "Scroll karo — card khud complete hoga",
      titleA: "Mehmaan khush hain.",
      titleB: "Hustle kisi ko nahi.",
      body: "Neeche scroll karte jao. Naam, taareekh, karyakram — invitation card khud complete hota jayega, aur sab bas shaadi enjoy karenge.",
      steps: [
        { title: "Do naam, ek shuruaat", body: "Couple shaadi ek baar banata hai. Excel nahi, bikhre groups nahi — ek khoobsurat page shuru." },
        { title: "Taareekh aa gayi", body: "Har guest ko wahi sahi taareekh aur countdown, apni bhasha me." },
        { title: "Jagah sab tak pahunchi", body: "Address aur map card ke saath chalta hai. \u201cKaha aana hai?\u201d wale phone nahi aate." },
        { title: "Har karyakram, saaf list me", body: "Haldi, sangeet, shaadi, reception — har function ka apna samay aur jagah." },
        { title: "RSVP khud tick hote gaye", body: "Guest ek personal link par har function ka jawab deta hai. Pakka headcount, peeche padna zero." },
        { title: "Shagun sapna pura karta hai", body: "Shagun goals seedha bharte hain — duplicate nahi, 0% cut, paisa seedha couple ko." },
        { title: "Card complete ho gaya", body: "Invitation, RSVP aur shagun ek live link par. Mehmaan naachte hain; list AreOne sambhalta hai." },
      ],
      together: "Parivaaron ke aashirvaad ke saath",
      names: "Aarav & Diya",
      date: "Shanivaar, 14 February 2027",
      venue: "The Tamarind Tree, Bengaluru",
      functions: ["Haldi · Guru 11 Feb", "Sangeet · Shukra 12 Feb", "Shaadi · Shani 14 Feb", "Reception · Ravi 15 Feb"],
      rsvp: ["Haldi ✓ 86", "Sangeet ✓ 142", "Shaadi ✓ 248"],
      goal: "Honeymoon fund",
      goalAmount: "₹1,50,000 me se ₹1,02,000",
      complete: "Invitation complete — milte hain shaadi me!",
      example: "Example card",
    },
    featuresEyebrow: "Sab kuch, ek jagah",
    featuresTitleA: "Ek link.",
    featuresTitleB: "Poori shaadi sambhal jaati hai.",
    features: [
      { title: "Har function ka alag RSVP", body: "Haldi, mehndi, sangeet, shaadi, reception — guest har karyakram ke liye alag haan/na bolta hai, saath me kitne log aayenge woh bhi. Yehi AreOne ki sabse badi taakat hai." },
      { title: "Guest list, ek saaf jagah", body: "Kaun kis side se hai, kitne log aayenge, khana kaisa — sab ek saaf list me, Excel ke jhanjhat bina. Travel / pickup details jald aa rahe hain (coming soon)." },
      { title: "WhatsApp reminders — coming soon", body: "Guest ka opt-in aaj hi record ho jaata hai. Automatic WhatsApp reminders abhi ban rahe hain — jab launch honge, sirf haan bolne walon ko function se pehle samay aur jagah ki yaad jayegi. Spam nahi." },
      { title: "Invitation cards gallery", body: "Har function ke liye khoobsurat design — haldi ke gende se walima ke gulaab tak. Card live hai: design badlo, link wahi rehta hai." },
      { title: "Shagun goals, seedha UPI", body: "Honeymoon, pehla ghar — apne sapne list karo. Guest shagun seedha aapke UPI par bhejta hai. 0% cut, hum paisa chhoote bhi nahi." },
      { title: "Hindi guest experience, bina OTP", body: "Dadi ji ko OTP nahi chahiye. Personal link kholo, bade button dabao, jawab gaya. Hindi aur English dono me." },
      { title: "Ladkiwale / ladkewale privacy", body: "Ladkiwale / ladkewale side-wise list, aur guest page par naam ya rakam dikhegi ya nahi — ye couple tay karta hai." },
      { title: "Photos aur yaadein", body: "Guest apni photos ek jagah share karte hain — shaadi ke baad 50 alag chats me dhundna nahi padta." },
    ],
    stepsEyebrow: "Kaise kaam karta hai",
    stepsTitleA: "Teen step.",
    stepsTitleB: "Bas.",
    steps: [
      { title: "Shaadi banao", body: "Naam, taareekh, functions aur card design chunein. Do minute lagte hain, koi card-payment nahi chahiye shuru karne ke liye." },
      { title: "Guest link bhejo", body: "Har guest ko uska personal link WhatsApp par bhej dein. App nahi, OTP nahi — link khola, jawab diya." },
      { title: "Sab automatic", body: "RSVP, har function ka headcount aur shagun — dashboard par sab khud update hota rehta hai. Aap shaadi enjoy karo." },
    ],
    cardsEyebrow: "॥ शुभ विवाह ॥ · Invitation Cards",
    cardsTitleA: "Har function ka apna card —",
    cardsTitleB: "preview bilkul free.",
    cardsBody:
      "Design chunein aur wahi card guests ke liye live wedding page ban jaata hai — RSVP aur shagun ke saath juda hua.",
    cardsCta: "Saare designs dekho",
    whoTitleA: "Aap kaun hain?",
    whoTitleB: "Wahi raasta chunein.",
    coupleTitle: "Couples ke liye",
    coupleBody:
      "Apni shaadi ka page banayein — guest list, har function ka RSVP, card design aur shagun goals. Parivaar ko ek link, aapko pakka headcount aur sukoon.",
    couplePoints: ["2 minute me setup", "Guest ko app/OTP nahi", "Shagun par 0% cut"],
    plannerTitle: "Wedding planners ke liye",
    plannerSoon: "Coming soon",
    plannerBody:
      "Kai shaadiyon ke guest, RSVP aur headcount ek dashboard par — ye planner dashboard abhi ban raha hai. Pilot me hum planners ke saath milkar ise bana rahe hain, taaki caterer ko guess nahi, pakka number mile.",
    plannerPoints: [
      "Kai shaadiyaan, ek dashboard (coming soon)",
      "Per-function headcount, aaj hi live hai",
      "Travel / pickup details (coming soon)",
      "Pilot batch me seedhi baat-cheet",
    ],
    plannerCta: "Pilot ke liye baat karo",
    pricingEyebrow: "Pricing",
    pricingTitleA: "Ek shaadi, ek saaf price.",
    pricingTitleB: "Jald aa raha hai.",
    pricingBody:
      "Hum pilot weddings ke saath AreOne ko perfect kar rahe hain, isliye final pricing abhi ghoshit nahi ki hai. Pilot me shamil couples ko early-access milega — aur shagun par hamesha 0% cut rahega, ye vaada pakka hai.",
    pricingCta: "Early access ke liye shuru karo",
    pricingCardTitle: "Per-wedding plan me shamil",
    pricingPoints: [
      "Guest list + har function ka RSVP",
      "Invitation card designs + live wedding page",
      "Per-function headcount (travel / pickup details coming soon)",
      "WhatsApp reminders — coming soon (guest ki marzi se)",
      "Shagun goals — seedha UPI, 0% cut",
      "Hindi + English guest experience",
    ],
    pricingNote:
      "Pilot pricing jald aa rahi hai. Tab tak demo dekhein aur apni shaadi ka page banana shuru karein.",
    faqEyebrow: "Sawaal-jawaab",
    faqTitleA: "Mann me jo hai,",
    faqTitleB: "yahi pooch liya.",
    faqs: [
      { q: "Guest ko app download karna padega?", a: "Bilkul nahi. Guest ko ek personal link milta hai — WhatsApp par tap karo, page khul gaya, haan/na dabao, ho gaya. Koi app nahi, koi OTP nahi, koi password nahi." },
      { q: "Har function ka alag RSVP kaise kaam karta hai?", a: "Guest ke link par saare karyakram alag-alag dikhte hain — haldi, mehndi, sangeet, shaadi, reception. Har ek ke liye woh haan, na ya shayad bol sakta hai aur bata sakta hai ki kul kitne log aayenge. Aapko har function ka pakka headcount milta hai." },
      { q: "Shagun ka paisa kaha jayega?", a: "Seedha couple ke UPI ID par. AreOne paisa kabhi apne paas nahi rakhta aur 0% cut leta hai — jo guest bhejta hai, pura ka pura aapko milta hai." },
      { q: "Hindi me chalega?", a: "Haan, guest page Hindi aur English dono me hai, bade saaf button ke saath. Bade-buzurg bhi bina kisi ki madad ke RSVP kar sakte hain." },
      { q: "Mera data safe hai?", a: "Guest list aur RSVP sirf couple ko dikhta hai. Har guest ka link personal hota hai, aur ladkiwale/ladkewale ki jaankari alag rakhi ja sakti hai. Hum aapka data bechte nahi hain. Detail ke liye Privacy page dekhein." },
      { q: "Wedding planner ke liye kya hai?", a: "Kai shaadiyon wala planner dashboard abhi ban raha hai (coming soon). Pilot me planners humse baat karke ek-ek shaadi AreOne par chala sakte hain — neeche planner section se baat shuru karein." },
    ],
    finalTitleA: "Pehle sample shaadi dekho,",
    finalTitleB: "phir apni banao.",
    finalBody:
      "Demo wedding me card, karyakram aur shagun — sab live hai, bilkul waise jaise aapke guest dekhenge.",
    finalDemo: "Sample wedding dekho",
    footerBody:
      "Guest list, RSVP, invitation cards aur shagun — Indian shaadiyon ke liye, ek hi jagah. Shagun seedha couple ke UPI par, 0% cut.",
    footerNote: "AreOne pilot phase me hai — pricing jald ghoshit hogi. Koi sawaal ho to Instagram par baat karein:",
    mock: {
      groupName: "Aarav ❤️ Diya ki Shaadi",
      invite: "Namaste Sharma ji 🙏 Aarav aur Diya ki shaadi me aapko bulaya gaya hai. Neeche tap karke batayein — aap kin karyakramon me aayenge?",
      reply: "Haan, hum aa rahe hain! 🎉",
      replyMeta: "Kul 4 log · Khana: Jain",
      reminder: "Dhanyavaad! 🙏 Sangeet kal shaam 7 baje, Shree Vatika Lawns me hai. Map aur samay yahi link par mil jayega.",
      headcount: "Headcount",
      example: "example",
      rows: [["Haldi", "86 log"], ["Sangeet", "142 log"], ["Reception", "210 log"]],
      food: "Khana: 160 veg · 38 jain · 12 non-veg — caterer ko pakka number.",
    },
  },
};
