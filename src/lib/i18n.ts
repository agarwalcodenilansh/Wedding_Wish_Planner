export type SupportedLang = "en" | "hi";

/**
 * i18n foundation (Sprint 3): every guest/invite/homepage string
 * lives in a catalog keyed by locale — GUEST_COPY here, INVITE_COPY
 * below, HOME_COPY in home-copy.ts. Locale resolution is consistent
 * everywhere: explicit ?lang= / toggle wins, then the wedding's own
 * language, then English. <html lang> is synced from the same value.
 */
export const SUPPORTED_LANGS: SupportedLang[] = ["en", "hi"];
export const LOCALE_STORAGE_KEY = "areone-locale";

export function resolveLocale(
  ...candidates: Array<string | null | undefined>
): SupportedLang {
  for (const c of candidates) {
    if (c === "hi" || c === "en") return c;
  }
  return "en";
}

export interface GuestCopy {
  weddingOf: string;
  pageHeading: string;
  pageSubheading: string;
  pausedTitle: string;
  pausedBody: string;
  goalButton: string;
  itemClaimedButton: string;
  goalFundedButton: string;
  statusOpen: string;
  statusAvailable: string;
  statusPartlyFunded: string;
  statusClaimed: string;
  statusFunded: string;
  receivedLabel: string;
  pledgedLabel: string;
  ofTarget: string;
  peopleContributed: (count: number) => string;
  giftedBy: string;
  aFriend: string;
  alreadyWithUsTitle: string;
  alreadyWithUsSubtitle: string;
  emptyReceivedList: string;
  givenByPrefix: string;
  footerTrust: string;
  footerSub: string;
  claimSheetTitle: string;
  yourNameLabel: string;
  yourNamePlaceholder: string;
  optionalTag: string;
  amountLabel: (symbol: string) => string;
  amountHint: (min: string, max: string) => string;
  messageLabel: string;
  messagePlaceholder: string;
  howToGiftLabel: string;
  payByUpi: string;
  payByUpiSub: string;
  payByLink: string;
  payByLinkSub: string;
  payByBank: string;
  payByBankSub: string;
  cashOption: string;
  cashOptionSub: string;
  continueBtn: string;
  submittingBtn: string;
  cancelBtn: string;
  paymentTitle: string;
  paymentLinkTitle: string;
  bankTitle: string;
  openPaymentLink: string;
  copyDetails: string;
  bankNote: string;
  paymentNote: (couple: string) => string;
  scanQrPrompt: string;
  upiIdLabel: string;
  copyUpi: string;
  copied: string;
  payNowBtn: string;
  desktopQrNote: string;
  ivePaidBtn: string;
  thankYouHeading: (name: string) => string;
  thankYouBody: (couple: string) => string;
  thankYouCashBody: (couple: string) => string;
  backToPageBtn: string;
  errorNameRequired: string;
  errorAmountRange: (min: string, max: string) => string;
  errorAlreadyTaken: string;
  errorGeneric: string;
  goalTypeContribution: string;
  goalTypeItem: string;
  goalTypeOpen: string;
  openGoalNote: string;
  itemGoalConfirmNote: string;
}

export const GUEST_COPY: Record<SupportedLang, GuestCopy> = {
  en: {
    weddingOf: "Celebrating the wedding of",
    pageHeading: "Here’s what we’re dreaming of",
    pageSubheading:
      "Your blessings and presence are the greatest gift. If you wish to give a gift with meaning — shagun, as we call it — here is what will truly help us build our life together.",
    pausedTitle: "The couple has paused gifting",
    pausedBody:
      "Thank you for visiting! The couple isn’t accepting new gift claims right now, and sends you all their love.",
    goalButton: "I’d love to gift this",
    itemClaimedButton: "Someone special has this covered",
    goalFundedButton: "Goal lovingly funded",
    statusOpen: "Open",
    statusAvailable: "Available",
    statusPartlyFunded: "Partly funded",
    statusClaimed: "Already taken",
    statusFunded: "Funded",
    receivedLabel: "Received",
    pledgedLabel: "Pledged",
    ofTarget: "of",
    peopleContributed: (count: number) =>
      count === 1 ? "1 person has contributed" : `${count} people have contributed`,
    giftedBy: "Gifted with love by",
    aFriend: "A friend",
    alreadyWithUsTitle: "Already with us",
    alreadyWithUsSubtitle:
      "Items we have already been blessed with — shared gently so no one buys duplicates.",
    emptyReceivedList: "Nothing yet, so anything you choose will be wonderful",
    givenByPrefix: "From",
    footerTrust: "Your gift goes directly to the couple. We never handle any money.",
    footerSub: "AreOne · Gifts with meaning (shagun)",
    claimSheetTitle: "Send your gift",
    yourNameLabel: "Your name",
    yourNamePlaceholder: "e.g., Meera Aunty or Aarav",
    optionalTag: "optional",
    amountLabel: (symbol: string) => `Amount (${symbol})`,
    amountHint: (min: string, max: string) => `Between ${min} and ${max}`,
    messageLabel: "Personal blessing or note",
    messagePlaceholder: "Wishing you both a lifetime of warmth and laughter...",
    howToGiftLabel: "How would you like to gift?",
    payByUpi: "Pay by UPI",
    payByUpiSub: "GPay, PhonePe, Paytm or any UPI app",
    payByLink: "Pay via payment link",
    payByLinkSub: "PayPal or the couple’s payment page — opens in a new tab",
    payByBank: "Bank transfer",
    payByBankSub: "Use the couple’s bank details, shown after you continue",
    cashOption: "I’ll bring my gift to the wedding",
    cashOptionSub: "Give cash or the gift in person — no online payment needed",
    continueBtn: "Continue",
    submittingBtn: "Saving your gesture...",
    cancelBtn: "Cancel",
    paymentTitle: "Send directly via UPI",
    paymentLinkTitle: "Send directly to the couple",
    bankTitle: "Send by bank transfer",
    openPaymentLink: "Open payment link",
    copyDetails: "Copy details",
    bankNote: "Please use your name as the transfer reference so the couple knows who to thank.",
    paymentNote: (couple: string) => `Your gift goes directly to ${couple}’s account`,
    scanQrPrompt: "Scan with GPay, PhonePe, Paytm or BHIM",
    upiIdLabel: "UPI ID",
    copyUpi: "Copy",
    copied: "Copied",
    payNowBtn: "Pay now in UPI app",
    desktopQrNote: "On a computer? Scan the QR code above with any UPI app on your phone.",
    ivePaidBtn: "I’ve paid",
    thankYouHeading: (name: string) => `Thank you, ${name}!`,
    thankYouBody: (couple: string) =>
      `${couple} will be so happy. They’ll confirm once it arrives in their bank account.`,
    thankYouCashBody: (couple: string) =>
      `${couple} will be so happy and can’t wait to celebrate with you in person!`,
    backToPageBtn: "Back to wedding page",
    errorNameRequired: "Please share your name so the couple knows who to thank.",
    errorAmountRange: (min: string, max: string) => `Please enter an amount between ${min} and ${max}.`,
    errorAlreadyTaken: "Someone just claimed this, would you like to pick another?",
    errorGeneric: "Something went wrong. Please try again in a moment.",
    goalTypeContribution: "Shared goal",
    goalTypeItem: "Single gift",
    goalTypeOpen: "Open gift",
    openGoalNote: "Any amount you wish to contribute goes straight toward this dream.",
    itemGoalConfirmNote:
      "Claiming this marks it as taken so no one else buys the same gift.",
  },
  hi: {
    weddingOf: "शुभ विवाह समारोह",
    pageHeading: "हमारी नई शुरुआत के सपने",
    pageSubheading:
      "आपका आशीर्वाद और उपस्थिति ही हमारे लिए सबसे बड़ा उपहार है। यदि आप शगुन देना चाहते हैं, तो यहाँ हमारी कुछ ज़रूरतें और सपने साझा किए हैं।",
    pausedTitle: "इस समय उपहार स्वीकार करना रुका हुआ है",
    pausedBody:
      "पधारने के लिए धन्यवाद! युगल ने फ़िलहाल नए उपहार चुनने का विकल्प रोका हुआ है। आपका स्नेह सदैव साथ है।",
    goalButton: "मैं यह उपहार देना चाहता/चाहती हूँ",
    itemClaimedButton: "किसी अपने ने इसे चुन लिया है",
    goalFundedButton: "यह सपना पूरा हो चुका है",
    statusOpen: "खुला है",
    statusAvailable: "उपलब्ध",
    statusPartlyFunded: "आंशिक सहयोग मिला",
    statusClaimed: "चुना जा चुका है",
    statusFunded: "पूरा हो चुका है",
    receivedLabel: "प्राप्त",
    pledgedLabel: "संकल्पित",
    ofTarget: "लक्ष्य",
    peopleContributed: (count: number) => `${count} लोगों ने सहयोग किया है`,
    giftedBy: "स्नेह सहित सहयोग",
    aFriend: "एक शुभचिंतक",
    alreadyWithUsTitle: "जो उपहार हमें पहले से मिल चुके हैं",
    alreadyWithUsSubtitle:
      "ये चीज़ें हमें पहले ही आशीर्वाद रूप में मिल चुकी हैं — ताकि एक जैसा उपहार दोबारा न आए।",
    emptyReceivedList: "अभी कुछ नहीं, इसलिए आप जो भी चुनेंगे वह बहुत सुंदर होगा",
    givenByPrefix: "प्रेषक",
    footerTrust:
      "आपका उपहार सीधे युगल के खाते में जाता है। हम कभी भी कोई धनराशि नहीं रखते।",
    footerSub: "AreOne · अर्थपूर्ण शगुन",
    claimSheetTitle: "अपना शगुन भेजें",
    yourNameLabel: "आपका नाम",
    yourNamePlaceholder: "जैसे: मीरा मौसी या आरव",
    optionalTag: "वैकल्पिक",
    amountLabel: (symbol: string) => `शगुन राशि (${symbol})`,
    amountHint: (min: string, max: string) => `${min} से ${max} के बीच`,
    messageLabel: "आशीर्वाद या संदेश",
    messagePlaceholder: "आप दोनों के सुखद और खुशहाल जीवन की मंगलकामनाएँ...",
    howToGiftLabel: "आप कैसे उपहार देना चाहेंगे?",
    payByUpi: "UPI से भुगतान करें",
    payByUpiSub: "GPay, PhonePe, Paytm या कोई भी UPI ऐप",
    payByLink: "Payment link से भेजें",
    payByLinkSub: "PayPal या युगल का payment page — नए tab में खुलेगा",
    payByBank: "Bank transfer",
    payByBankSub: "युगल के bank details आगे दिखेंगे",
    cashOption: "मैं शादी में नकद शगुन दूँगा/दूँगी",
    cashOptionSub: "समारोह में प्रत्यक्ष रूप से भेंट करें — ऑनलाइन भुगतान की आवश्यकता नहीं",
    continueBtn: "आगे बढ़ें",
    submittingBtn: "सहेजा जा रहा है...",
    cancelBtn: "रद्द करें",
    paymentTitle: "सीधे UPI से भेजें",
    paymentLinkTitle: "सीधे युगल को भेजें",
    bankTitle: "Bank transfer से भेजें",
    openPaymentLink: "Payment link खोलें",
    copyDetails: "Details कॉपी करें",
    bankNote: "कृपया transfer reference में अपना नाम लिखें ताकि युगल धन्यवाद कह सकें।",
    paymentNote: (couple: string) =>
      `आपका शगुन सीधे ${couple} के बैंक खाते में जाता है`,
    scanQrPrompt: "GPay, PhonePe, Paytm या BHIM से स्कैन करें",
    upiIdLabel: "UPI आईडी",
    copyUpi: "कॉपी करें",
    copied: "कॉपी हो गया",
    payNowBtn: "UPI ऐप में अभी भुगतान करें",
    desktopQrNote:
      "कंप्यूटर पर हैं? अपने फ़ोन के किसी भी UPI ऐप से ऊपर दिया QR कोड स्कैन करें।",
    ivePaidBtn: "मैंने भुगतान कर दिया है",
    thankYouHeading: (name: string) => `बहुत-बहुत धन्यवाद, ${name}!`,
    thankYouBody: (couple: string) =>
      `${couple} को बहुत ख़ुशी होगी। खाते में राशि आने पर वे इसकी पुष्टि करेंगे।`,
    thankYouCashBody: (couple: string) =>
      `${couple} को बहुत ख़ुशी होगी और वे शादी में आपसे मिलने के लिए उत्सुक हैं!`,
    backToPageBtn: "विवाह पृष्ठ पर वापस जाएँ",
    errorNameRequired: "कृपया अपना नाम लिखें ताकि युगल आपको धन्यवाद कह सकें।",
    errorAmountRange: (min: string, max: string) => `कृपया ${min} से ${max} के बीच की राशि दर्ज करें।`,
    errorAlreadyTaken:
      "अभी-अभी किसी और ने यह उपहार चुन लिया है, क्या आप कोई दूसरा चुनना चाहेंगे?",
    errorGeneric: "कुछ गड़बड़ हो गई। कृपया थोड़ी देर बाद फिर प्रयास करें।",
    goalTypeContribution: "सामूहिक लक्ष्य",
    goalTypeItem: "एकल उपहार",
    goalTypeOpen: "खुला आशीर्वाद",
    openGoalNote: "आपकी स्वेच्छा की कोई भी राशि सीधे इस सपने में जुड़ती है।",
    itemGoalConfirmNote:
      "इसे चुनने पर यह दूसरों को 'चुना जा चुका' दिखेगा ताकि एक जैसा उपहार दोबारा न आए।",
  },
};

/** Invite/RSVP page catalog (extracted Sprint 3; was Hindi-hardcoded). */
export interface InviteCopy {
  brandTagline: string;
  viewWeddingPage: string;
  eyebrow: string;
  greeting: (name: string) => string;
  intro: string;
  savedTitle: string;
  savedBody: string;
  noEvents: string;
  timeLabel: string;
  viewMap: string;
  dressLabel: string;
  willYouCome: string;
  yes: string;
  maybe: string;
  no: string;
  howMany: string;
  oneLess: string;
  oneMore: string;
  mealQuestion: string;
  dietQuestion: string;
  chooseOptional: string;
  allergyPlaceholder: string;
  whatsappTitle: string;
  whatsappBody: string;
  submit: string;
  submitAgain: string;
  submitting: string;
  footerNote: string;
  loading: string;
  loadError: string;
  pickOneError: string;
  saveError: string;
  networkError: string;
  weddingInvitation: string;
  sideLabelPrefix: string;
}

export const INVITE_COPY: Record<SupportedLang, InviteCopy> = {
  en: {
    brandTagline: "Gifts with meaning",
    viewWeddingPage: "View wedding page →",
    eyebrow: "You are invited",
    greeting: (name) => `Hello ${name} 🙏`,
    intro:
      "You are invited to the wedding celebrations. Tell us below, for each celebration, whether you will join us. No login or OTP needed.",
    savedTitle: "Thank you! Your reply is in.",
    savedBody: "Plans change? Open this same link again to update your reply.",
    noEvents: "Celebration details are coming soon.",
    timeLabel: "Time",
    viewMap: "View map",
    dressLabel: "Dress",
    willYouCome: "Will you join this celebration?",
    yes: "Yes, I'll be there",
    maybe: "Maybe",
    no: "Can't make it",
    howMany: "How many of you are coming?",
    oneLess: "One less",
    oneMore: "One more",
    mealQuestion: "Meal preference?",
    dietQuestion: "Your food preference (for all celebrations)",
    chooseOptional: "Choose (optional)",
    allergyPlaceholder: "Tell us the allergy / need, e.g. peanut allergy",
    whatsappTitle: "Send me details on WhatsApp",
    whatsappBody:
      "— a reminder with the time and venue before each celebration. No spam.",
    submit: "Send reply",
    submitAgain: "Update and send again",
    submitting: "Sending…",
    footerNote:
      "This link is only for you. To change your reply, open this same link again.",
    loading: "Opening your invitation…",
    loadError:
      "This invite link doesn't look right. Please ask the family for a new link.",
    pickOneError: "Please answer for at least one celebration — yes, no or maybe.",
    saveError: "Your reply didn't save. Please try again.",
    networkError: "Network trouble. Please try again.",
    weddingInvitation: "Wedding invitation",
    sideLabelPrefix: "Invited from",
  },
  hi: {
    brandTagline: "Shagun with meaning",
    viewWeddingPage: "Wedding page dekhein →",
    eyebrow: "॥ शुभ विवाह ॥",
    greeting: (name) => `नमस्ते ${name} जी 🙏`,
    intro:
      "Aapko shaadi ke karyakramon me bulaya gaya hai. Neeche har karyakram ke liye batayein — aap aa rahe hain ya nahi. Koi login ya OTP nahi chahiye.",
    savedTitle: "धन्यवाद! Aapka jawab mil gaya hai।",
    savedBody:
      "Plan badle to isi link ko dobara kholkar jawab badal sakte hain.",
    noEvents: "Karyakramon ki jaankari jald aayegi.",
    timeLabel: "Samay",
    viewMap: "Map par dekhein",
    dressLabel: "Pehnaava",
    willYouCome: "Kya aap is karyakram me aayenge?",
    yes: "हाँ, आऊँगा/आऊँगी",
    maybe: "शायद",
    no: "नहीं आ पाऊँगा",
    howMany: "Kul kitne log aayenge?",
    oneLess: "Ek kam",
    oneMore: "Ek zyada",
    mealQuestion: "Khana kaisa chahiye?",
    dietQuestion: "Aapke khane ki pasand (sab karyakramon ke liye)",
    chooseOptional: "Chunein (optional)",
    allergyPlaceholder: "Allergy / zaroorat likhein, jaise peanut allergy",
    whatsappTitle: "WhatsApp par jaankari bhejein",
    whatsappBody:
      "— har karyakram se pehle samay aur jagah ki yaad dilane ke liye. Spam nahi bheja jayega.",
    submit: "जवाब भेजें",
    submitAgain: "Jawab badalkar dobara bhejein",
    submitting: "Bheja ja raha hai…",
    footerNote:
      "Ye link sirf aapke liye hai. Jawab badalna ho to yahi link dobara kholein.",
    loading: "निमंत्रण खुल रहा है…",
    loadError:
      "Ye invite link sahi nahi lag raha. Kripya parivaar se naya link maangein.",
    pickOneError:
      "Kripya kam se kam ek karyakram ke liye jawab chunein — हाँ, नहीं या शायद।",
    saveError: "Jawab save nahi hua. Dobara koshish karein.",
    networkError: "Network me dikkat hai. Dobara koshish karein.",
    weddingInvitation: "शादी का निमंत्रण",
    sideLabelPrefix: "Aamantran",
  },
};
