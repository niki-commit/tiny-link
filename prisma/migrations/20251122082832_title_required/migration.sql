/*
  Warnings:

  - Made the column `title` on table `Link` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Link" ALTER COLUMN "title" SET NOT NULL;
