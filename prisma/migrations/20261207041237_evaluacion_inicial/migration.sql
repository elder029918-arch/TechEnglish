-- CreateEnum
CREATE TYPE "ExamKind" AS ENUM ('PLACEMENT', 'WEEKLY');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CefrLevel" ADD VALUE 'A1' BEFORE 'A2';
ALTER TYPE "CefrLevel" ADD VALUE 'C1' AFTER 'B2';

-- AlterTable
ALTER TABLE "Exam" ADD COLUMN     "kind" "ExamKind" NOT NULL DEFAULT 'WEEKLY';

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "placedAt" TIMESTAMP(3);
