ALTER TABLE "claims" ADD COLUMN "cancel_token_hash" text;--> statement-breakpoint
ALTER TABLE "claims" ADD COLUMN "idempotency_key" text;--> statement-breakpoint
ALTER TABLE "otp_codes" ADD COLUMN "attempts" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "claims_idempotency_key_idx" ON "claims" USING btree ("idempotency_key");