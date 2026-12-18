ALTER TABLE "assistant_conversations" ADD COLUMN "channel" text DEFAULT 'web' NOT NULL;--> statement-breakpoint
ALTER TABLE "assistant_conversations" ADD CONSTRAINT "assistant_conversations_channel" CHECK ("assistant_conversations"."channel" IN ('web', 'whatsapp'));--> statement-breakpoint
ALTER TABLE "assistant_messages" ADD COLUMN "external_id" text;--> statement-breakpoint
CREATE UNIQUE INDEX "assistant_messages_external_idx" ON "assistant_messages" USING btree ("external_id") WHERE "assistant_messages"."external_id" IS NOT NULL;
