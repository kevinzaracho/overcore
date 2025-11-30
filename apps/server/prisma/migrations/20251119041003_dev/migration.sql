-- DropIndex
DROP INDEX "Session_userId_idx";

-- CreateTable
CREATE TABLE "Theme" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "json" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Theme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ThemeMember" (
    "id" TEXT NOT NULL,
    "themeId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'VIEWER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ThemeMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Theme_name_idx" ON "Theme"("name");

-- CreateIndex
CREATE INDEX "ThemeMember_userId_idx" ON "ThemeMember"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "ThemeMember_themeId_userId_key" ON "ThemeMember"("themeId", "userId");

-- CreateIndex
CREATE INDEX "EasySignIn_token_id_idx" ON "EasySignIn"("token", "id");

-- CreateIndex
CREATE INDEX "RecoveryCode_email_code_idx" ON "RecoveryCode"("email", "code");

-- CreateIndex
CREATE INDEX "RegisteredCode_email_code_idx" ON "RegisteredCode"("email", "code");

-- CreateIndex
CREATE INDEX "Session_userId_token_idx" ON "Session"("userId", "token");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- AddForeignKey
ALTER TABLE "ThemeMember" ADD CONSTRAINT "ThemeMember_themeId_fkey" FOREIGN KEY ("themeId") REFERENCES "Theme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ThemeMember" ADD CONSTRAINT "ThemeMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
