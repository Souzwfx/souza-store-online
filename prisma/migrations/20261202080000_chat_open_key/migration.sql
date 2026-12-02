-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN "openKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Conversation_openKey_key" ON "Conversation"("openKey");
