-- CreateEnum (idempotente)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'SelfLevel') THEN
    CREATE TYPE "SelfLevel" AS ENUM ('CERO', 'INTERMEDIO', 'MEDIO', 'AVANZADO');
  END IF;
END $$;

-- AlterEnum
ALTER TYPE "Module" ADD VALUE IF NOT EXISTS 'LESSON';

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN IF NOT EXISTS "birthYear" INTEGER,
ADD COLUMN IF NOT EXISTS "onboardedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "pathGraduatedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "pathStartUnit" INTEGER,
ADD COLUMN IF NOT EXISTS "selfLevel" "SelfLevel";

-- CreateTable
CREATE TABLE IF NOT EXISTS "LessonProgress" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "lessonId" TEXT NOT NULL,
    "stars" INTEGER NOT NULL,
    "bestPct" INTEGER NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LessonProgress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "LessonProgress_userId_lessonId_key" ON "LessonProgress"("userId", "lessonId");

-- AddForeignKey
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'LessonProgress_userId_fkey') THEN
    ALTER TABLE "LessonProgress" ADD CONSTRAINT "LessonProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- RLS: activado y sin políticas (solo el servidor accede, como las demás tablas)
ALTER TABLE "LessonProgress" ENABLE ROW LEVEL SECURITY;
