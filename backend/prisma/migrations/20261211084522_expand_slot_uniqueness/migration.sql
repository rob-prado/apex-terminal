/*
  Warnings:

  - A unique constraint covering the columns `[type,name,starts_at]` on the table `slots` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "slots_type_name_starts_at_key" ON "slots"("type", "name", "starts_at");

DROP INDEX IF EXISTS "reservations_confirmed_slot_unique";
CREATE UNIQUE INDEX "reservations_occupied_slot_unique" ON "reservations"("slot_id") WHERE "status" IN ('CONFIRMED', 'CHECKED_IN', 'COMPLETED');
