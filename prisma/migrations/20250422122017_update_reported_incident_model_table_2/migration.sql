/*
  Warnings:

  - The `resolvedAt` column on the `ReportedIncident` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "ReportedIncident" DROP COLUMN "resolvedAt",
ADD COLUMN     "resolvedAt" JSONB;
