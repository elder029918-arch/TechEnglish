-- CreateEnum
CREATE TYPE "Focus" AS ENUM ('IT', 'GENERAL', 'MIXED');

-- CreateEnum
CREATE TYPE "GeneratedKind" AS ENUM ('LISTENING', 'READING', 'WRITING', 'SCENARIO');

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN     "focus" "Focus" NOT NULL DEFAULT 'MIXED';

-- CreateTable
CREATE TABLE "GeneratedContent" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "kind" "GeneratedKind" NOT NULL,
    "level" "CefrLevel" NOT NULL,
    "focus" "Focus" NOT NULL,
    "data" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneratedContent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GeneratedContent_userId_kind_level_idx" ON "GeneratedContent"("userId", "kind", "level");

-- AddForeignKey
ALTER TABLE "GeneratedContent" ADD CONSTRAINT "GeneratedContent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Solo el servidor (Prisma) accede: sin acceso por la API pública de Supabase.
ALTER TABLE "GeneratedContent" ENABLE ROW LEVEL SECURITY;
