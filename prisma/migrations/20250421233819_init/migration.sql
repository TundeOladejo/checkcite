-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "inspectionCount" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "categoryStatus" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompletedInspection" (
    "id" TEXT NOT NULL,
    "savedNotes" JSONB NOT NULL,
    "incidentComments" JSONB NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "notes" JSONB NOT NULL,
    "images" JSONB NOT NULL,
    "flaggedIssues" JSONB NOT NULL,
    "score" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "CompletedInspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviCompletedInspection" (
    "id" TEXT NOT NULL,
    "incidentComments" JSONB NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "notes" JSONB NOT NULL,
    "savedNotes" JSONB NOT NULL,
    "images" JSONB NOT NULL,
    "flaggedIssues" JSONB NOT NULL,
    "score" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "type" JSONB NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "DviCompletedInspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviAccess" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "hasDvi" BOOLEAN NOT NULL,
    "dviAddedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DviAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviCategory" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "categoryStatus" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "inspectionCount" INTEGER NOT NULL,

    CONSTRAINT "DviCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviInspection" (
    "id" TEXT NOT NULL,
    "handlers" JSONB NOT NULL,
    "activeUsers" JSONB NOT NULL,
    "location" JSONB NOT NULL,
    "type" JSONB NOT NULL,
    "assignee" JSONB NOT NULL,
    "schedule" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "entries" JSONB NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "DviInspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviIssue" (
    "id" TEXT NOT NULL,
    "comment" JSONB NOT NULL,
    "location" JSONB NOT NULL,
    "type" JSONB NOT NULL,
    "status" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3),
    "inspectionId" TEXT NOT NULL,
    "flaggedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "issueHandler" TEXT NOT NULL,
    "flaggedIssues" JSONB NOT NULL,
    "organizationId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "isReassigned" TEXT NOT NULL,
    "inspectionAssignee" JSONB NOT NULL,

    CONSTRAINT "DviIssue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviQuestion" (
    "id" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "answerType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DviQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviType" (
    "id" TEXT NOT NULL,
    "typeName" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "DviType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Escalation" (
    "id" TEXT NOT NULL,
    "facility" JSONB NOT NULL,
    "target" JSONB NOT NULL,
    "reminder" JSONB NOT NULL,
    "categoryData" JSONB NOT NULL,

    CONSTRAINT "Escalation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Facility" (
    "id" TEXT NOT NULL,
    "facilityName" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "Facility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FacilityType" (
    "id" TEXT NOT NULL,
    "typeName" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "value" TEXT NOT NULL,

    CONSTRAINT "FacilityType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inspection" (
    "id" TEXT NOT NULL,
    "activeUsers" JSONB NOT NULL,
    "facility" JSONB NOT NULL,
    "type" TEXT NOT NULL,
    "assignee" JSONB NOT NULL,
    "schedule" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "entries" JSONB NOT NULL,
    "handlers" JSONB NOT NULL,
    "organizationId" TEXT NOT NULL,
    "status" TEXT NOT NULL,

    CONSTRAINT "Inspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invite" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "organizationName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Issue" (
    "id" TEXT NOT NULL,
    "comment" JSONB NOT NULL,
    "facility" JSONB NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3),
    "inspectionId" TEXT NOT NULL,
    "flaggedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "issueHandler" TEXT NOT NULL,
    "flaggedIssues" JSONB NOT NULL,
    "organizationId" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "isReassigned" TEXT NOT NULL,

    CONSTRAINT "Issue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "organizationName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "dviAddedAt" TIMESTAMP(3),
    "hasDvi" BOOLEAN NOT NULL,
    "dviRemovedAt" TIMESTAMP(3),

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Otp" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "otp" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Otp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "userPermissions" JSONB NOT NULL,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportedIncident" (
    "id" TEXT NOT NULL,
    "images" JSONB NOT NULL,
    "facility" JSONB NOT NULL,
    "type" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "serialNumber" TEXT NOT NULL,
    "inspectionId" TEXT NOT NULL,
    "reportedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "comment" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "reportee" TEXT NOT NULL,
    "fixImages" JSONB NOT NULL,
    "fixStatus" TEXT NOT NULL,

    CONSTRAINT "ReportedIncident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedCustomQuestion" (
    "id" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "answerType" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SavedCustomQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourGuide" (
    "id" TEXT NOT NULL,
    "tourCompleted" BOOLEAN NOT NULL,

    CONSTRAINT "TourGuide_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "gearBox" TEXT NOT NULL,
    "engineHorsePower" TEXT NOT NULL,
    "bodyType" TEXT NOT NULL,
    "bodyColor" TEXT NOT NULL,
    "mileage" TEXT NOT NULL,
    "wheelBase" TEXT NOT NULL,
    "condition" TEXT NOT NULL,
    "chasis" TEXT NOT NULL,
    "driveWheel" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "createdAt" TEXT NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);
