-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "category" TEXT,
    "organizationId" TEXT,
    "value" TEXT,
    "status" TEXT,
    "inspectionCount" INTEGER,
    "description" TEXT,
    "categoryStatus" TEXT,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompletedInspection" (
    "id" TEXT NOT NULL,
    "savedNotes" JSONB,
    "incidentComments" JSONB,
    "inspectionId" TEXT NOT NULL,
    "answers" JSONB,
    "notes" JSONB,
    "images" JSONB,
    "flaggedIssues" JSONB,
    "score" INTEGER,
    "category" TEXT,
    "comment" TEXT,
    "serialNumber" TEXT,
    "type" TEXT,
    "completedAt" TIMESTAMP(3),
    "status" TEXT,
    "organizationId" TEXT,
    "resolvedAt" JSONB,

    CONSTRAINT "CompletedInspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviCompletedInspection" (
    "id" TEXT NOT NULL,
    "incidentComments" JSONB,
    "inspectionId" TEXT,
    "answers" JSONB,
    "notes" JSONB,
    "savedNotes" JSONB,
    "images" JSONB,
    "flaggedIssues" JSONB,
    "score" INTEGER,
    "category" TEXT,
    "comment" TEXT,
    "serialNumber" TEXT,
    "type" JSONB,
    "completedAt" TIMESTAMP(3),
    "status" TEXT,
    "organizationId" TEXT,

    CONSTRAINT "DviCompletedInspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviAccess" (
    "id" TEXT NOT NULL,
    "itemId" TEXT,
    "hasDvi" BOOLEAN,
    "dviAddedAt" TIMESTAMP(3),

    CONSTRAINT "DviAccess_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviCategory" (
    "id" TEXT NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "categoryStatus" TEXT,
    "organizationId" TEXT,
    "value" TEXT,
    "inspectionCount" INTEGER,

    CONSTRAINT "DviCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviInspection" (
    "id" TEXT NOT NULL,
    "handlers" JSONB,
    "activeUsers" JSONB,
    "location" JSONB,
    "type" JSONB,
    "assignee" JSONB,
    "schedule" TEXT,
    "category" TEXT,
    "status" TEXT,
    "createdAt" TIMESTAMP(3),
    "serialNumber" TEXT,
    "entries" JSONB,
    "organizationId" TEXT,

    CONSTRAINT "DviInspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviIssue" (
    "id" TEXT NOT NULL,
    "comment" JSONB,
    "location" JSONB,
    "type" JSONB,
    "status" TEXT,
    "serialNumber" TEXT,
    "dueDate" TIMESTAMP(3),
    "inspectionId" TEXT,
    "flaggedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3),
    "issueHandler" TEXT,
    "flaggedIssues" JSONB,
    "organizationId" TEXT,
    "category" TEXT,
    "isReassigned" TEXT,
    "inspectionAssignee" JSONB,

    CONSTRAINT "DviIssue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviQuestion" (
    "id" TEXT NOT NULL,
    "text" TEXT,
    "type" TEXT,
    "answerType" TEXT,
    "createdAt" TIMESTAMP(3),

    CONSTRAINT "DviQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DviType" (
    "id" TEXT NOT NULL,
    "typeName" TEXT,
    "organizationId" TEXT,
    "value" TEXT,

    CONSTRAINT "DviType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Escalation" (
    "id" TEXT NOT NULL,
    "facility" JSONB,
    "target" JSONB,
    "reminder" JSONB,
    "categoryData" JSONB,

    CONSTRAINT "Escalation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Facility" (
    "id" TEXT NOT NULL,
    "facilityName" TEXT,
    "type" TEXT,
    "location" TEXT,
    "status" TEXT,
    "organizationId" TEXT,

    CONSTRAINT "Facility_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FacilityType" (
    "id" TEXT NOT NULL,
    "typeName" TEXT,
    "organizationId" TEXT,
    "value" TEXT,

    CONSTRAINT "FacilityType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inspection" (
    "id" TEXT NOT NULL,
    "activeUsers" JSONB,
    "facility" JSONB,
    "type" TEXT,
    "assignee" JSONB,
    "schedule" JSONB,
    "category" TEXT,
    "createdAt" TIMESTAMP(3),
    "serialNumber" TEXT,
    "entries" JSONB,
    "handlers" JSONB,
    "organizationId" TEXT,
    "status" TEXT,
    "inspectionStartDate" TIMESTAMP(3),

    CONSTRAINT "Inspection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Invite" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT,
    "role" TEXT,
    "userId" TEXT,
    "organizationId" TEXT,
    "organizationName" TEXT,
    "createdAt" TIMESTAMP(3),
    "facilities" JSONB,
    "facility" TEXT,

    CONSTRAINT "Invite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Issue" (
    "id" TEXT NOT NULL,
    "comment" JSONB,
    "facility" JSONB,
    "type" TEXT,
    "status" TEXT,
    "serialNumber" TEXT,
    "dueDate" JSONB,
    "inspectionId" TEXT,
    "flaggedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3),
    "issueHandler" TEXT,
    "flaggedIssues" JSONB,
    "organizationId" TEXT,
    "category" TEXT,
    "isReassigned" TEXT,
    "inspectionAssignee" JSONB,
    "incidentComments" JSONB,
    "resolvedAt" JSONB,

    CONSTRAINT "Issue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "country" TEXT,
    "state" TEXT,
    "address" TEXT,
    "organizationId" TEXT,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "organizationId" TEXT,
    "organizationName" TEXT,
    "email" TEXT,
    "role" TEXT,
    "createdAt" TIMESTAMP(3),
    "userId" TEXT,
    "itemId" TEXT,
    "dviAddedAt" TIMESTAMP(3),
    "hasDvi" BOOLEAN,
    "dviRemovedAt" TIMESTAMP(3),
    "groupEmail" JSONB,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Otp" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT,
    "otp" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3),
    "updatedAt" JSONB,

    CONSTRAINT "Otp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "userPermissions" JSONB,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReportedIncident" (
    "id" TEXT NOT NULL,
    "images" JSONB,
    "facility" JSONB,
    "type" TEXT,
    "status" TEXT,
    "serialNumber" TEXT,
    "inspectionId" TEXT,
    "reportedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3),
    "comment" TEXT,
    "organizationId" TEXT,
    "reportee" TEXT,
    "fixImages" JSONB,
    "fixStatus" TEXT,
    "resolvedAt" JSONB,
    "reportedFrom" TEXT,
    "isReassigned" TEXT,
    "assignedAt" JSONB,

    CONSTRAINT "ReportedIncident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedCustomQuestion" (
    "id" TEXT NOT NULL,
    "question" TEXT,
    "type" TEXT,
    "category" TEXT,
    "answerType" TEXT,
    "organizationId" TEXT,
    "createdAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "SavedCustomQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TourGuide" (
    "id" TEXT NOT NULL,
    "tourCompleted" BOOLEAN,

    CONSTRAINT "TourGuide_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" TEXT NOT NULL,
    "make" TEXT,
    "model" TEXT,
    "year" TEXT,
    "gearBox" TEXT,
    "engineHorsePower" TEXT,
    "bodyType" TEXT,
    "bodyColor" TEXT,
    "mileage" TEXT,
    "wheelBase" TEXT,
    "condition" TEXT,
    "chasis" TEXT,
    "driveWheel" TEXT,
    "location" TEXT,
    "organizationId" TEXT,
    "createdAt" TEXT,
    "vin" TEXT,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

