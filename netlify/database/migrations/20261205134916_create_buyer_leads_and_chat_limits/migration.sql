CREATE TABLE "assistant_limits" (
	"bucket" text PRIMARY KEY,
	"count" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "buyer_leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"name" text NOT NULL,
	"contact" text NOT NULL,
	"enquiry" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "assistant_limits_expires_at_idx" ON "assistant_limits" ("expires_at");--> statement-breakpoint
CREATE INDEX "buyer_leads_created_at_idx" ON "buyer_leads" ("created_at");