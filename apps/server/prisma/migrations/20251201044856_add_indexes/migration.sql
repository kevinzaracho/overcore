-- DropIndex
DROP INDEX "EasySignIn_token_id_idx";

-- DropIndex
DROP INDEX "Session_userId_token_idx";

-- CreateIndex
CREATE INDEX "EasySignIn_token_idx" ON "EasySignIn"("token");

-- CreateIndex
CREATE INDEX "EasySignIn_expiresAt_idx" ON "EasySignIn"("expiresAt");

-- CreateIndex
CREATE INDEX "Project_updatedAt_idx" ON "Project"("updatedAt");

-- CreateIndex
CREATE INDEX "RecoveryCode_email_idx" ON "RecoveryCode"("email");

-- CreateIndex
CREATE INDEX "RecoveryCode_expiresAt_idx" ON "RecoveryCode"("expiresAt");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Session_token_idx" ON "Session"("token");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");
