-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "isGuest" BOOLEAN NOT NULL DEFAULT true,
    "quota" INTEGER NOT NULL DEFAULT 10,
    "quotaUsed" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Textbook" (
    "id" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "grade" INTEGER NOT NULL,
    "semester" TEXT NOT NULL,
    "unitNumber" INTEGER NOT NULL,
    "unitTitle" TEXT NOT NULL,
    "lessonTitle" TEXT NOT NULL,
    "songName" TEXT NOT NULL,
    "keySignature" TEXT,
    "timeSignature" TEXT,

    CONSTRAINT "Textbook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonPlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "textbookId" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "sectionConfig" JSONB NOT NULL,
    "markdownContent" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "tokenCost" INTEGER,
    "inputSnapshot" JSONB,
    "modelName" TEXT,
    "promptVersion" TEXT,
    "errorMessage" TEXT,
    "durationMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LessonPlan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Textbook_version_grade_semester_unitNumber_lessonTitle_key" ON "Textbook"("version", "grade", "semester", "unitNumber", "lessonTitle");

-- CreateIndex
CREATE INDEX "LessonPlan_batchId_idx" ON "LessonPlan"("batchId");

-- CreateIndex
CREATE INDEX "LessonPlan_userId_idx" ON "LessonPlan"("userId");

-- AddForeignKey
ALTER TABLE "LessonPlan" ADD CONSTRAINT "LessonPlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LessonPlan" ADD CONSTRAINT "LessonPlan_textbookId_fkey" FOREIGN KEY ("textbookId") REFERENCES "Textbook"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
