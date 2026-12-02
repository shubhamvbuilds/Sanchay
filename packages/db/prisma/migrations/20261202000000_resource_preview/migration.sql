-- Rich link previews
ALTER TABLE "resources" ADD COLUMN "description" TEXT;
ALTER TABLE "resources" ADD COLUMN "image" TEXT;

-- Fast per-user listing ordered by recency
CREATE INDEX "resources_userId_savedAt_idx" ON "resources"("userId", "savedAt");
