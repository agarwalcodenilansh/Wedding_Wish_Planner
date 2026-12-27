/**
 * Seed a clean, future-dated demo wedding into the LOCAL database.
 * Local only: refuses to run against a non-localhost DATABASE_URL.
 *
 *   npm run db:local     (terminal 1, keep running)
 *   npm run db:push      (terminal 2, first time)
 *   npm run seed:local
 *
 * Demo login: phone 9876543210 — in dev the OTP is shown on the
 * login screen itself (OTP_PROVIDER=dev), no SMS needed.
 */
import crypto from "node:crypto";
import pg from "pg";

const url =
  process.env.DATABASE_URL ??
  "postgresql://postgres:postgres@127.0.0.1:5433/app_db";

if (!/@(127\.0\.0\.1|localhost)[:/]/.test(url)) {
  console.error("⛔ Seed sirf localhost database par chalega. DATABASE_URL check karo.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();

const DEMO_PHONE = "+919876543210";
const SLUG = "aarav-diya-demo";

// Idempotent: wipe previous demo wedding/couple.
await client.query(
  `DELETE FROM weddings WHERE slug = $1`,
  [SLUG]
);
await client.query(`DELETE FROM couples WHERE phone = $1`, [DEMO_PHONE]);

const { rows: [couple] } = await client.query(
  `INSERT INTO couples (phone) VALUES ($1) RETURNING id`,
  [DEMO_PHONE]
);

const { rows: [wedding] } = await client.query(
  `INSERT INTO weddings
     (couple_id, slug, partner_1_name, partner_2_name, wedding_date, story,
      upi_id, show_names, show_amounts, language, hashtag, venue_name, venue_address, card_template_id)
   VALUES ($1,$2,'Aarav','Diya','2027-02-14',
           'College ki library se shuru hui kahani, ab shaadi tak pahunch gayi hai.',
           'areone-demo-do-not-pay@example.invalid', true, false, 'hi', 'AaravWedsDiya',
           'Shree Vatika Lawns', 'MG Road, Jaipur, Rajasthan', 'shaadi-pheras')
   RETURNING id`,
  [couple.id, SLUG]
);

const events = [
  ["2027-02-11", "10:00", "Haldi", "Ghar ka aangan", "Aarav Niwas, Malviya Nagar, Jaipur", "Peela pehnaava", 1],
  ["2027-02-11", "16:00", "Mehndi", "Shree Vatika Lawns", "MG Road, Jaipur", "Hara / rang-biranga", 2],
  ["2027-02-12", "19:00", "Sangeet", "Shree Vatika Lawns", "MG Road, Jaipur", "Chamkeela ethnic", 3],
  ["2027-02-14", "19:00", "Shaadi (Vivah)", "Shree Vatika Lawns", "MG Road, Jaipur", "Paramparik poshaak", 4],
  ["2027-02-15", "19:30", "Reception", "Shree Vatika Lawns", "MG Road, Jaipur", "Formal / ethnic", 5],
];
for (const [date, time, title, location, address, dress, order] of events) {
  await client.query(
    `INSERT INTO wedding_events
       (wedding_id, event_date, time, title, location, venue_address, dress_code, icon, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'ceremony',$8)`,
    [wedding.id, date, time, title, location, address, dress, order]
  );
}

const goals = [
  ["Honeymoon — Kerala", "Backwaters me kuch din sirf hum dono ke liye.", "contribution", 120000, 1],
  ["Pehla ghar — down payment", "Apne chhote se ghar ki shuruaat.", "contribution", 500000, 2],
  ["Mixer grinder", "Kitchen ke liye — ek hi chahiye, duplicate nahi!", "item", 8000, 3],
];
for (const [title, desc, type, target, order] of goals) {
  await client.query(
    `INSERT INTO goals (wedding_id, title, description, type, target_amount, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6)`,
    [wedding.id, title, desc, type, target, order]
  );
}

const guests = [
  ["Sharma Parivaar", "+919812345678", "bride", "Mamaji ka parivaar", "Sharma family", 4, "veg"],
  ["Priya Verma", "+919876500001", "bride", "College dost", "College friends", 1, "veg"],
  ["Gupta Parivaar", "+919812340000", "groom", "Chachaji ka parivaar", "Gupta family", 5, "jain"],
  ["Rohan Mehta", "+919876500002", "groom", "Office dost", "Office", 2, "non-veg"],
  ["Dadi ji", null, "both", "Parivaar ki sabse badi", "Family", 1, "jain"],
];
const inviteLinks = [];
for (const [name, phone, side, relation, group, party, diet] of guests) {
  const token = crypto.randomBytes(24).toString("base64url");
  await client.query(
    `INSERT INTO guests
       (wedding_id, name, phone, side, relation, group_name, party_size, diet, invite_token)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
    [wedding.id, name, phone, side, relation, group, party, diet, token]
  );
  inviteLinks.push(`  ${name}: http://localhost:3000/invite/${token}`);
}

console.log("✅ Demo wedding ready hai (Aarav ❤️ Diya, 14 Feb 2027)");
console.log("Couple login: http://localhost:3000/couple/login");
console.log("  Phone: 9876543210  (OTP login screen par hi dikhega, dev mode)");
console.log("Guest page: http://localhost:3000/w/aarav-diya-demo");
console.log("Guest invite links (bina OTP RSVP):");
console.log(inviteLinks.join("\n"));

await client.end();
