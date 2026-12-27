ALTER TABLE "couples" ALTER COLUMN "phone" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "otp_codes" ALTER COLUMN "phone" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "weddings" ALTER COLUMN "upi_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "couples" ADD COLUMN "email" text;--> statement-breakpoint
ALTER TABLE "otp_codes" ADD COLUMN "identifier" text;--> statement-breakpoint
ALTER TABLE "otp_codes" ADD COLUMN "channel" text DEFAULT 'phone' NOT NULL;--> statement-breakpoint
ALTER TABLE "weddings" ADD COLUMN "currency" text DEFAULT 'INR' NOT NULL;--> statement-breakpoint
ALTER TABLE "weddings" ADD COLUMN "timezone" text DEFAULT 'Asia/Kolkata' NOT NULL;--> statement-breakpoint
ALTER TABLE "weddings" ADD COLUMN "payment_link" text;--> statement-breakpoint
ALTER TABLE "weddings" ADD COLUMN "bank_details" text;--> statement-breakpoint
CREATE INDEX "otp_codes_identifier_idx" ON "otp_codes" USING btree ("identifier");--> statement-breakpoint
ALTER TABLE "couples" ADD CONSTRAINT "couples_email_unique" UNIQUE("email");--> statement-breakpoint
UPDATE "otp_codes" SET "identifier" = "phone" WHERE "identifier" IS NULL AND "phone" IS NOT NULL;