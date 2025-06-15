-- AlterTable
ALTER TABLE "Inspection" ALTER COLUMN "handlers" DROP NOT NULL;

-- AlterTable
ALTER TABLE "Issue" ALTER COLUMN "issueHandler" DROP NOT NULL;
