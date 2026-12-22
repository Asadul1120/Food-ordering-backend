-- CreateEnum
CREATE TYPE "CategorySection" AS ENUM ('MENU', 'KITCHEN_STORE');

-- AlterTable
ALTER TABLE "categories" ADD COLUMN     "section" "CategorySection" NOT NULL DEFAULT 'MENU';
