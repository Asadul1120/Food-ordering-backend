-- AlterTable
ALTER TABLE "products" ADD COLUMN     "isSliding" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isTodaysAvailable" BOOLEAN NOT NULL DEFAULT false;
