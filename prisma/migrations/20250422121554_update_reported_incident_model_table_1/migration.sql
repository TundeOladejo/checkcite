-- AlterTable
ALTER TABLE "ReportedIncident" ADD COLUMN     "resolvedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "Vehicle" ALTER COLUMN "wheelBase" DROP NOT NULL,
ALTER COLUMN "driveWheel" DROP NOT NULL,
ALTER COLUMN "location" DROP NOT NULL;
