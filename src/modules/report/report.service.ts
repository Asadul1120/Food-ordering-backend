import { prisma } from "../../lib/prisma.ts";

import { OrderStatus, PaymentStatus } from "../../generated/prisma/enums.ts";

import { toCents, toMoney } from "../../utils/money.ts";

import type { ISalesReportQuery } from "./report.interface.ts";

const REPORT_TIME_ZONE = "Asia/Dhaka";

// Add one calendar day to a YYYY-MM-DD date.
const getNextDate = (dateValue: string) => {
  const date = new Date(`${dateValue}T00:00:00.000Z`);

  date.setUTCDate(date.getUTCDate() + 1);

  return date.toISOString().slice(0, 10);
};

// Convert a date to Bangladesh local date.
const getDhakaDateKey = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: REPORT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
};

// Create every date in the selected range.
const getDateKeys = (startDate: string, endDate: string) => {
  const dates: string[] = [];

  const current = new Date(`${startDate}T00:00:00.000Z`);

  const end = new Date(`${endDate}T00:00:00.000Z`);

  while (current <= end) {
    dates.push(current.toISOString().slice(0, 10));

    current.setUTCDate(current.getUTCDate() + 1);
  }

  return dates;
};

// Get sales, order status and popular product reports.
const GetSalesReport = async (query: ISalesReportQuery) => {
  const { startDate, endDate } = query;

  // Bangladesh date range.
  const startAt = new Date(`${startDate}T00:00:00+06:00`);

  const endAt = new Date(`${getNextDate(endDate)}T00:00:00+06:00`);

  // Orders are counted by the date they were placed.
  const orderWhere = {
    createdAt: {
      gte: startAt,
      lt: endAt,
    },
  };

  // Sales are counted by payment completion date.
  const paidPaymentWhere = {
    paymentStatus: PaymentStatus.PAID,
    paidAt: {
      gte: startAt,
      lt: endAt,
    },
  };

  const [
    totalOrders,
    statusGroups,
    salesSummary,
    paidPayments,
    popularProductGroups,
  ] = await Promise.all([
    // Total orders.
    prisma.order.count({
      where: orderWhere,
    }),

    // Orders grouped by status.
    prisma.order.groupBy({
      by: ["orderStatus"],
      where: orderWhere,
      _count: {
        _all: true,
      },
    }),

    // Total successful payment amount.
    prisma.payment.aggregate({
      where: paidPaymentWhere,
      _sum: {
        amount: true,
      },
      _count: {
        _all: true,
      },
    }),

    // Daily sales information.
    prisma.payment.findMany({
      where: paidPaymentWhere,
      select: {
        orderId: true,
        amount: true,
        paidAt: true,
      },
    }),

    // Top five popular products.
    prisma.orderItem.groupBy({
      by: ["productId"],

      where: {
        order: {
          is: {
            payments: {
              some: paidPaymentWhere,
            },
          },
        },
      },

      _sum: {
        quantity: true,
        subtotal: true,
      },

      orderBy: [
        {
          _sum: {
            quantity: "desc",
          },
        },
        {
          _sum: {
            subtotal: "desc",
          },
        },
      ],

      take: 5,
    }),
  ]);

  // All available order statuses.
  const allOrderStatuses = [
    OrderStatus.PENDING,
    OrderStatus.CONFIRMED,
    OrderStatus.PREPARING,
    OrderStatus.READY,
    OrderStatus.OUT_FOR_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.CANCELLED,
  ];

  // Prepare status report.
  const orderStatusReport = allOrderStatuses.map((status) => ({
    status,

    count:
      statusGroups.find((item) => item.orderStatus === status)?._count?._all ??
      0,
  }));

  // Completed orders.
  const completedOrders =
    orderStatusReport.find((item) => item.status === OrderStatus.DELIVERED)
      ?.count ?? 0;

  // Prepare daily sales using exact BDT cents.
  const dailySalesMap = new Map<
    string,
    {
      salesCents: bigint;
      orderIds: Set<string>;
    }
  >();

  // Initialize every date with zero sales.
  for (const date of getDateKeys(startDate, endDate)) {
    dailySalesMap.set(date, {
      salesCents: 0n,
      orderIds: new Set<string>(),
    });
  }

  const paidOrderIds = new Set<string>();

  // Calculate sales for each day.
  for (const payment of paidPayments) {
    if (!payment.paidAt) continue;

    const dateKey = getDhakaDateKey(payment.paidAt);

    const dayReport = dailySalesMap.get(dateKey);

    if (!dayReport) continue;

    dayReport.salesCents += toCents(payment.amount.toString());

    dayReport.orderIds.add(payment.orderId);

    paidOrderIds.add(payment.orderId);
  }

  // Convert daily report into an array.
  const salesByDay = Array.from(dailySalesMap.entries()).map(
    ([date, report]) => ({
      date,
      totalSales: toMoney(report.salesCents),
      paidOrders: report.orderIds.size,
    }),
  );

  // Get current product names.
  const popularProductIds = popularProductGroups.map(
    (product) => product.productId,
  );

  const products = popularProductIds.length
    ? await prisma.product.findMany({
        where: {
          id: {
            in: popularProductIds,
          },
        },
        select: {
          id: true,
          name: true,
        },
      })
    : [];

  const productNameMap = new Map(
    products.map((product) => [product.id, product.name]),
  );

  // Prepare popular products.
  const popularProducts = popularProductGroups.map((product) => ({
    productId: product.productId,

    productName: productNameMap.get(product.productId) ?? "Unknown product",

    totalQuantity: product._sum?.quantity ?? 0,

    totalSales: product._sum?.subtotal?.toString() ?? "0.00",
  }));

  const totalSales = salesSummary._sum?.amount?.toString() ?? "0.00";

  return {
    dateRange: {
      startDate,
      endDate,
      timeZone: REPORT_TIME_ZONE,
    },

    summary: {
      totalSales,

      paidOrders: paidOrderIds.size,

      paidTransactions: salesSummary._count?._all ?? 0,

      totalOrders,

      completedOrders,

      completionRate:
        totalOrders > 0
          ? Number(((completedOrders / totalOrders) * 100).toFixed(2))
          : 0,
    },

    salesByDay,

    orderStatus: orderStatusReport,

    popularProducts,
  };
};

export const reportService = {
  GetSalesReport,
};
