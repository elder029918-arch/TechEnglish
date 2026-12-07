-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "Module" ADD VALUE 'REVIEW';
ALTER TYPE "Module" ADD VALUE 'CHALLENGE';

-- AlterTable
ALTER TABLE "ErrorLog" ADD COLUMN     "lastReviewedAt" TIMESTAMP(3),
ADD COLUMN     "masteredAt" TIMESTAMP(3),
ADD COLUMN     "reviewOk" INTEGER NOT NULL DEFAULT 0;
