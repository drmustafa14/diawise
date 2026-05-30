CREATE TABLE "articles" (
	"id" serial PRIMARY KEY,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"category" text NOT NULL,
	"author" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "chat_history" (
	"id" serial PRIMARY KEY,
	"user_id" text NOT NULL,
	"message" text NOT NULL,
	"sender" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "glucose_logs" (
	"id" serial PRIMARY KEY,
	"user_id" text NOT NULL,
	"reading" real NOT NULL,
	"reading_type" text NOT NULL,
	"date_time" timestamp NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "medications" (
	"id" serial PRIMARY KEY,
	"user_id" text NOT NULL,
	"medication_name" text NOT NULL,
	"dose" text NOT NULL,
	"frequency" text NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY,
	"full_name" text NOT NULL,
	"age" integer,
	"gender" text,
	"height" real,
	"weight" real,
	"diabetes_type" text,
	"diagnosis_date" text,
	"current_medications" text,
	"latest_hba1c" real,
	"blood_glucose_target_low" real DEFAULT 70,
	"blood_glucose_target_high" real DEFAULT 180,
	"weight_target" real,
	"notification_settings" text DEFAULT '{"email":true,"push":false}',
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "reminders" (
	"id" serial PRIMARY KEY,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"type" text NOT NULL,
	"time" text NOT NULL,
	"days" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weight_logs" (
	"id" serial PRIMARY KEY,
	"user_id" text NOT NULL,
	"weight" real NOT NULL,
	"date_time" timestamp NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chat_history" ADD CONSTRAINT "chat_history_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "glucose_logs" ADD CONSTRAINT "glucose_logs_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "medications" ADD CONSTRAINT "medications_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reminders" ADD CONSTRAINT "reminders_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "weight_logs" ADD CONSTRAINT "weight_logs_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;