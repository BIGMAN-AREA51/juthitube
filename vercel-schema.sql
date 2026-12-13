-- JuthiTube database schema for Vercel Postgres / Neon / Supabase.
-- Paste this whole file into your database SQL editor and run ONCE.
-- Safe to run on a fresh database. Tables: users, sessions, downloads.

CREATE TABLE "downloads" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer,
  "guest_id" text,
  "ip_hash" text,
  "platform" text NOT NULL,
  "type" text NOT NULL,
  "quality" integer NOT NULL,
  "source_url" text NOT NULL,
  "is_guest" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "sessions" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL,
  "token_hash" text NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE "users" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "password_hash" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

ALTER TABLE "downloads" ADD CONSTRAINT "downloads_user_id_users_id_fk"
  FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
  ON DELETE set null ON UPDATE no action;

ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk"
  FOREIGN KEY ("user_id") REFERENCES "public"."users"("id")
  ON DELETE cascade ON UPDATE no action;

CREATE INDEX "downloads_guest_id_idx" ON "downloads" USING btree ("guest_id");
CREATE INDEX "downloads_ip_hash_idx" ON "downloads" USING btree ("ip_hash");
CREATE INDEX "downloads_user_id_idx" ON "downloads" USING btree ("user_id");
CREATE UNIQUE INDEX "sessions_token_hash_unique" ON "sessions" USING btree ("token_hash");
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");
CREATE UNIQUE INDEX "users_email_unique" ON "users" USING btree ("email");
