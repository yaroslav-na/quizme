ALTER TABLE "quizzes" ALTER COLUMN "description" SET DEFAULT '';--> statement-breakpoint
UPDATE "quizzes" SET "description" = '' WHERE "description" IS NULL;--> statement-breakpoint
ALTER TABLE "quizzes" ALTER COLUMN "description" SET NOT NULL;