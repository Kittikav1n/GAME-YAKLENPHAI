-- CreateEnum
CREATE TYPE "RoomStatus" AS ENUM ('WAITING', 'PLAYING', 'CLOSED');

-- CreateEnum
CREATE TYPE "MatchStatus" AS ENUM ('IN_PROGRESS', 'FINISHED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "RoundStatus" AS ENUM ('IN_PROGRESS', 'FINISHED', 'CANCELLED');

-- CreateTable
CREATE TABLE "game" (
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minPlayers" INTEGER NOT NULL,
    "maxPlayers" INTEGER NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "game_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "room" (
    "id" TEXT NOT NULL,
    "roomCode" VARCHAR(6) NOT NULL,
    "gameCode" TEXT NOT NULL,
    "hostUserId" TEXT NOT NULL,
    "status" "RoomStatus" NOT NULL DEFAULT 'WAITING',
    "maxPlayers" INTEGER NOT NULL,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "room_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "room_member" (
    "roomId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "seatNo" INTEGER,
    "isReady" BOOLEAN NOT NULL DEFAULT false,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leftAt" TIMESTAMP(3),

    CONSTRAINT "room_member_pkey" PRIMARY KEY ("roomId","userId")
);

-- CreateTable
CREATE TABLE "match" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "gameCode" TEXT NOT NULL,
    "status" "MatchStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "rulesSnapshot" JSONB NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "match_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "match_player" (
    "matchId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "seatNo" INTEGER NOT NULL,
    "totalScore" INTEGER NOT NULL DEFAULT 0,
    "placement" INTEGER,

    CONSTRAINT "match_player_pkey" PRIMARY KEY ("matchId","userId")
);

-- CreateTable
CREATE TABLE "round" (
    "matchId" TEXT NOT NULL,
    "roundNo" INTEGER NOT NULL,
    "status" "RoundStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "state" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "round_pkey" PRIMARY KEY ("matchId","roundNo")
);

-- CreateTable
CREATE TABLE "round_result" (
    "matchId" TEXT NOT NULL,
    "roundNo" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "scoreDelta" INTEGER NOT NULL,
    "details" JSONB,

    CONSTRAINT "round_result_pkey" PRIMARY KEY ("matchId","roundNo","userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "room_roomCode_key" ON "room"("roomCode");

-- CreateIndex
CREATE INDEX "room_hostUserId_status_idx" ON "room"("hostUserId", "status");

-- CreateIndex
CREATE INDEX "room_gameCode_status_idx" ON "room"("gameCode", "status");

-- CreateIndex
CREATE INDEX "room_member_userId_leftAt_idx" ON "room_member"("userId", "leftAt");

-- CreateIndex
CREATE UNIQUE INDEX "room_member_roomId_seatNo_key" ON "room_member"("roomId", "seatNo");

-- CreateIndex
CREATE INDEX "match_roomId_startedAt_idx" ON "match"("roomId", "startedAt");

-- CreateIndex
CREATE INDEX "match_gameCode_startedAt_idx" ON "match"("gameCode", "startedAt");

-- CreateIndex
CREATE INDEX "match_player_userId_idx" ON "match_player"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "match_player_matchId_seatNo_key" ON "match_player"("matchId", "seatNo");

-- CreateIndex
CREATE INDEX "round_result_matchId_userId_idx" ON "round_result"("matchId", "userId");

-- AddForeignKey
ALTER TABLE "room" ADD CONSTRAINT "room_gameCode_fkey" FOREIGN KEY ("gameCode") REFERENCES "game"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room" ADD CONSTRAINT "room_hostUserId_fkey" FOREIGN KEY ("hostUserId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_member" ADD CONSTRAINT "room_member_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "room"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "room_member" ADD CONSTRAINT "room_member_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match" ADD CONSTRAINT "match_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match" ADD CONSTRAINT "match_gameCode_fkey" FOREIGN KEY ("gameCode") REFERENCES "game"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_player" ADD CONSTRAINT "match_player_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "match_player" ADD CONSTRAINT "match_player_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "round" ADD CONSTRAINT "round_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "match"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "round_result" ADD CONSTRAINT "round_result_matchId_roundNo_fkey" FOREIGN KEY ("matchId", "roundNo") REFERENCES "round"("matchId", "roundNo") ON DELETE CASCADE ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "round_result" ADD CONSTRAINT "round_result_matchId_userId_fkey" FOREIGN KEY ("matchId", "userId") REFERENCES "match_player"("matchId", "userId") ON DELETE CASCADE ON UPDATE RESTRICT;

-- Keep these PostgreSQL constraints in the migration. A room runs one match
-- at a time, and a match has only one current deal.
CREATE UNIQUE INDEX "match_one_active_per_room" ON "match" ("roomId")
    WHERE "status" = 'IN_PROGRESS';
CREATE UNIQUE INDEX "round_one_active_per_match" ON "round" ("matchId")
    WHERE "status" = 'IN_PROGRESS';

ALTER TABLE "game" ADD CONSTRAINT "game_player_range"
    CHECK ("minPlayers" >= 2 AND "maxPlayers" >= "minPlayers");

ALTER TABLE "room"
    ADD CONSTRAINT "room_code_format" CHECK ("roomCode" ~ '^[A-Z0-9]{6}$'),
    ADD CONSTRAINT "room_capacity" CHECK ("maxPlayers" >= 2),
    ADD CONSTRAINT "room_closed_at" CHECK (("status" = 'CLOSED') = ("closedAt" IS NOT NULL));

ALTER TABLE "room_member" ADD CONSTRAINT "room_member_seat"
    CHECK (("leftAt" IS NULL AND "seatNo" IS NOT NULL AND "seatNo" > 0)
        OR ("leftAt" IS NOT NULL AND "seatNo" IS NULL AND NOT "isReady"));

ALTER TABLE "match" ADD CONSTRAINT "match_ended_at"
    CHECK (("status" = 'IN_PROGRESS') = ("endedAt" IS NULL));

ALTER TABLE "match_player"
    ADD CONSTRAINT "match_player_seat" CHECK ("seatNo" > 0),
    ADD CONSTRAINT "match_player_placement" CHECK ("placement" > 0);

ALTER TABLE "round"
    ADD CONSTRAINT "round_number" CHECK ("roundNo" > 0),
    ADD CONSTRAINT "round_version" CHECK ("version" >= 0),
    ADD CONSTRAINT "round_ended_at" CHECK (("status" = 'IN_PROGRESS') = ("endedAt" IS NULL));

-- Initial lobby options. Player limits can be adjusted in the game catalog.
INSERT INTO "game" ("code", "name", "minPlayers", "maxPlayers") VALUES
    ('POK_DENG', 'ป๊อกเด้ง', 2, 9),
    ('DUMMY', 'ดัมมี่', 2, 4),
    ('KHAENG', 'ไพ่แคง', 2, 6);
