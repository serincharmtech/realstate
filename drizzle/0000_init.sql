CREATE TABLE IF NOT EXISTS "inquiries" (
	"id" serial PRIMARY KEY NOT NULL,
	"ref" text NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"property_id" integer,
	"property_title" text,
	"visit_date" date,
	"message" text,
	"status" text DEFAULT 'new' NOT NULL,
	"staff_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inquiries_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "login_failures" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "owner_leads" (
	"id" serial PRIMARY KEY NOT NULL,
	"ref" text NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"type" text NOT NULL,
	"purpose" text NOT NULL,
	"area" text NOT NULL,
	"address" text,
	"land_sqft" double precision,
	"land_system" text DEFAULT 'kattha' NOT NULL,
	"asking_price" bigint,
	"message" text,
	"status" text DEFAULT 'new' NOT NULL,
	"staff_note" text,
	"property_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "owner_leads_ref_unique" UNIQUE("ref")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "properties" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"title_ne" text,
	"type" text NOT NULL,
	"purpose" text DEFAULT 'sale' NOT NULL,
	"status" text DEFAULT 'available' NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"price" bigint NOT NULL,
	"price_unit" text DEFAULT 'total' NOT NULL,
	"price_total" bigint NOT NULL,
	"negotiable" boolean DEFAULT false NOT NULL,
	"area" text NOT NULL,
	"address" text,
	"map_url" text,
	"land_sqft" double precision,
	"land_system" text DEFAULT 'kattha' NOT NULL,
	"frontage_ft" double precision,
	"road_ft" double precision,
	"facing" text,
	"built_sqft" integer,
	"beds" integer,
	"baths" integer,
	"floors" double precision,
	"parking" integer,
	"features" text[] DEFAULT '{}' NOT NULL,
	"description" text,
	"images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"papers_seen_on" date,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "properties_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"data" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "owner_leads" ADD CONSTRAINT "owner_leads_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE set null ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "inquiries_status_idx" ON "inquiries" USING btree ("status");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "inquiries_phone_idx" ON "inquiries" USING btree ("phone");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "owner_leads_phone_idx" ON "owner_leads" USING btree ("phone");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "properties_browse_idx" ON "properties" USING btree ("published","purpose","type");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "properties_price_idx" ON "properties" USING btree ("price_total");