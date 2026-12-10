-- CreateEnum
CREATE TYPE "AccountType" AS ENUM ('PERSON', 'AGENCY');

-- CreateEnum
CREATE TYPE "AccountIntent" AS ENUM ('RENT', 'LIST', 'BOTH');

-- AlterTable
ALTER TABLE "users" ADD COLUMN "accountType" "AccountType" NOT NULL DEFAULT 'PERSON',
ADD COLUMN "intent" "AccountIntent" NOT NULL DEFAULT 'BOTH',
ADD COLUMN "legalName" TEXT,
ADD COLUMN "nit" TEXT,
ADD COLUMN "companyAddress" TEXT,
ADD COLUMN "bio" TEXT,
ADD COLUMN "city" TEXT,
ADD COLUMN "neighborhood" TEXT,
ADD COLUMN "verifiedAt" TIMESTAMP(3),
ADD COLUMN "statusReason" TEXT,
ADD COLUMN "termsAcceptedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "users_status_accountType_idx" ON "users"("status", "accountType");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");
