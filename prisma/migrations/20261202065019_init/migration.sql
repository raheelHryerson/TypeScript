-- CreateEnum
CREATE TYPE "AtsProvider" AS ENUM ('greenhouse', 'lever', 'ashby', 'workday', 'custom', 'unknown');

-- CreateEnum
CREATE TYPE "WorkArrangement" AS ENUM ('remote', 'hybrid', 'onsite', 'unknown');

-- CreateEnum
CREATE TYPE "JobDateSource" AS ENUM ('employer', 'ats', 'first_seen', 'unknown');

-- CreateTable
CREATE TABLE "Company" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "careerUrl" TEXT NOT NULL,
    "atsProvider" "AtsProvider" NOT NULL DEFAULT 'unknown',
    "boardId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Job" (
    "id" TEXT NOT NULL,
    "externalId" TEXT NOT NULL,
    "companyId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "workArrangement" "WorkArrangement" NOT NULL DEFAULT 'unknown',
    "url" TEXT NOT NULL,
    "postedAt" TIMESTAMP(3),
    "sourceUpdatedAt" TIMESTAMP(3),
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dateSource" "JobDateSource" NOT NULL DEFAULT 'unknown',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Company_isActive_atsProvider_idx" ON "Company"("isActive", "atsProvider");

-- CreateIndex
CREATE INDEX "Company_atsProvider_boardId_idx" ON "Company"("atsProvider", "boardId");

-- CreateIndex
CREATE INDEX "Job_companyId_isActive_idx" ON "Job"("companyId", "isActive");

-- CreateIndex
CREATE INDEX "Job_isActive_workArrangement_idx" ON "Job"("isActive", "workArrangement");

-- CreateIndex
CREATE INDEX "Job_isActive_firstSeenAt_idx" ON "Job"("isActive", "firstSeenAt");

-- CreateIndex
CREATE INDEX "Job_postedAt_idx" ON "Job"("postedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Job_companyId_externalId_key" ON "Job"("companyId", "externalId");

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
