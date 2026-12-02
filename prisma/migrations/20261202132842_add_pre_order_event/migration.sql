-- CreateEnum
CREATE TYPE "OrderType" AS ENUM ('REGULAR', 'PRE_ORDER');

-- CreateEnum
CREATE TYPE "PreOrderEventStatus" AS ENUM ('DRAFT', 'ACTIVE', 'PAUSED', 'CANCELLED', 'COMPLETED');

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "orderType" "OrderType" NOT NULL DEFAULT 'REGULAR',
ADD COLUMN     "preOrderEventId" TEXT;

-- CreateTable
CREATE TABLE "pre_order_events" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "servesCount" INTEGER NOT NULL DEFAULT 1,
    "includedItems" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bookingOpensAt" TIMESTAMP(3) NOT NULL,
    "bookingClosesAt" TIMESTAMP(3) NOT NULL,
    "cookingDate" TIMESTAMP(3) NOT NULL,
    "maxQuantity" INTEGER NOT NULL,
    "reservedQuantity" INTEGER NOT NULL DEFAULT 0,
    "status" "PreOrderEventStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pre_order_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pre_order_events_productId_idx" ON "pre_order_events"("productId");

-- CreateIndex
CREATE INDEX "pre_order_events_status_bookingOpensAt_idx" ON "pre_order_events"("status", "bookingOpensAt");

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_preOrderEventId_fkey" FOREIGN KEY ("preOrderEventId") REFERENCES "pre_order_events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pre_order_events" ADD CONSTRAINT "pre_order_events_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
