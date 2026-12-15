CREATE TABLE IF NOT EXISTS "file_documents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "original_name" text NOT NULL,
  "blob_url" text NOT NULL,
  "content_type" text NOT NULL,
  "size" integer NOT NULL,
  "is_public" boolean DEFAULT false NOT NULL,
  "uploaded_by" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "file_documents_created_at_idx" ON "file_documents" USING btree ("created_at" DESC);
