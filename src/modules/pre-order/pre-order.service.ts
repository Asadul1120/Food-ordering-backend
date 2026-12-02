
import { randomBytes, createHash } from "node:crypto";

import {
  OrderType,
  PaymentStatus,
  PaymentMethod,
  PreOrderEventStatus,
  UserRole,
} from "../../generated/prisma/enums.ts";

import { prisma } from "../../lib/prisma.ts";

import { AppError } from "../../utils/AppError.ts";

import {
  toCents,
  toMoney,
} from "../../utils/money.ts";

import type {
  ICreatePreOrderEventInput,
  IUpdatePreOrderEventInput,
  ICreatePreOrderReservationInput,
} from "./pre-order.interface.ts";

// Check Event Date
const validateEventDates = (
  bookingOpensAt: Date,
  bookingClosesAt: Date,
  cookingDate: Date,
) => {
  if (bookingOpensAt >= bookingClosesAt) {
    throw new AppError(
      400,
      "Booking opening time must be before closing time",
    );
  }

  if (bookingClosesAt >= cookingDate) {
    throw new AppError(
      400,
      "Booking must close before cooking date",
    );
  }
};

// Calculate Booking Status
const getBookingStatus = (event: {
  status: PreOrderEventStatus;
  bookingOpensAt: Date;
  bookingClosesAt: Date;
  maxQuantity: number;
  reservedQuantity: number;
}) => {
  if (event.status !== PreOrderEventStatus.ACTIVE) {
    return event.status;
  }

  const now = new Date();

  if (now < event.bookingOpensAt) {
    return "UPCOMING";
  }

  if (now >= event.bookingClosesAt) {
    return "CLOSED";
  }

  if (event.reservedQuantity >= event.maxQuantity) {
    return "SOLD_OUT";
  }

  return "OPEN";
};

// 1. Create Pre-order Event
const CreatePreOrderEvent = async (
  payload: ICreatePreOrderEventInput,
) => {
  const product = await prisma.product.findUnique({
    where: {
      id: payload.productId,
    },
    select: {
      id: true,
      isAvailable: true,
      category: {
        select: {
          isActive: true,
        },
      },
    },
  });

  if (!product) {
    throw new AppError(404, "Product not found");
  }

  if (!product.isAvailable || !product.category.isActive) {
    throw new AppError(400, "Selected product is unavailable");
  }

  validateEventDates(
    payload.bookingOpensAt,
    payload.bookingClosesAt,
    payload.cookingDate,
  );

  return prisma.preOrderEvent.create({
    data: {
      ...payload,
      status: PreOrderEventStatus.DRAFT,
    },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          imageUrl: true,
        },
      },
    },
  });
};

// 2. Get All Events
const GetAllPreOrderEvents = async (isAdmin = false) => {
  const events = await prisma.preOrderEvent.findMany({
    where: isAdmin
      ? {}
      : {
          status: PreOrderEventStatus.ACTIVE,
        },

    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          imageUrl: true,
        },
      },
    },

    orderBy: {
      cookingDate: "asc",
    },
  });

  return events.map((event) => ({
    ...event,

    availableQuantity:
      event.maxQuantity - event.reservedQuantity,

    bookingStatus: getBookingStatus(event),
  }));
};

// 3. Get Event Details
const GetPreOrderEventById = async (
  eventId: string,
  isAdmin = false,
) => {
  const event = await prisma.preOrderEvent.findUnique({
    where: {
      id: eventId,
    },

    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          imageUrl: true,
        },
      },
    },
  });

  if (!event) {
    throw new AppError(404, "Pre-order event not found");
  }

  if (!isAdmin && event.status !== PreOrderEventStatus.ACTIVE) {
    throw new AppError(404, "Pre-order event not found");
  }

  return {
    ...event,

    availableQuantity:
      event.maxQuantity - event.reservedQuantity,

    bookingStatus: getBookingStatus(event),
  };
};

// 4. Update Event
const UpdatePreOrderEvent = async (
  eventId: string,
  payload: IUpdatePreOrderEventInput,
) => {
  const event = await prisma.preOrderEvent.findUnique({
    where: {
      id: eventId,
    },
  });

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  const bookingOpensAt =
    payload.bookingOpensAt ?? event.bookingOpensAt;

  const bookingClosesAt =
    payload.bookingClosesAt ?? event.bookingClosesAt;

  const cookingDate =
    payload.cookingDate ?? event.cookingDate;

  validateEventDates(
    bookingOpensAt,
    bookingClosesAt,
    cookingDate,
  );

  if (
    payload.maxQuantity !== undefined &&
    payload.maxQuantity < event.reservedQuantity
  ) {
    throw new AppError(
      400,
      "Maximum quantity cannot be less than reserved quantity",
    );
  }

  if (
    payload.productId &&
    payload.productId !== event.productId &&
    event.reservedQuantity > 0
  ) {
    throw new AppError(
      400,
      "Product cannot be changed after reservations",
    );
  }

  if (payload.productId) {
    const product = await prisma.product.findUnique({
      where: {
        id: payload.productId,
      },
      select: {
        id: true,
        isAvailable: true,
        category: {
          select: {
            isActive: true,
          },
        },
      },
    });

    if (
      !product ||
      !product.isAvailable ||
      !product.category.isActive
    ) {
      throw new AppError(400, "Selected product is unavailable");
    }
  }

  return prisma.preOrderEvent.update({
    where: {
      id: eventId,
    },

    data: payload,

    include: {
      product: {
        select: {
          id: true,
          name: true,
          imageUrl: true,
        },
      },
    },
  });
};

// 5. Update Event Status
const UpdatePreOrderEventStatus = async (
  eventId: string,
  status: PreOrderEventStatus,
) => {
  const event = await prisma.preOrderEvent.findUnique({
    where: {
      id: eventId,
    },
  });

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (status === PreOrderEventStatus.ACTIVE) {
    const now = new Date();

    if (
      event.bookingClosesAt <= now ||
      event.cookingDate <= now
    ) {
      throw new AppError(
        400,
        "This event cannot be activated because its dates have passed",
      );
    }
  }

  return prisma.preOrderEvent.update({
    where: {
      id: eventId,
    },
    data: {
      status,
    },
  });
};

// 6. Delete Event
const DeletePreOrderEvent = async (eventId: string) => {
  const event = await prisma.preOrderEvent.findUnique({
    where: {
      id: eventId,
    },
    include: {
      _count: {
        select: {
          orders: true,
        },
      },
    },
  });

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event._count.orders > 0) {
    throw new AppError(
      409,
      "This event has reservations and cannot be deleted",
    );
  }

  return prisma.preOrderEvent.delete({
    where: {
      id: eventId,
    },
  });
};

// 7. Create Reservation - Customer & Guest
const CreatePreOrderReservation = async (
  eventId: string,
  payload: ICreatePreOrderReservationInput,
  userId?: string,
  userRole?: UserRole,
) => {
  // Only Customer and Guest can reserve
  if (userId && userRole !== UserRole.CUSTOMER) {
    throw new AppError(
      403,
      "Only customers can create reservations",
    );
  }

  if (!userId && userRole) {
    throw new AppError(403, "You are not allowed to reserve");
  }

  if (
    payload.paymentMethod !== PaymentMethod.CASH_ON_DELIVERY &&
    payload.paymentMethod !== PaymentMethod.BKASH
  ) {
    throw new AppError(400, "Invalid payment method");
  }

  const orderNumber =
    `PRE-${randomBytes(16).toString("hex").toUpperCase()}`;

  // Guest receives a secure token
  const guestToken = userId
    ? null
    : randomBytes(32).toString("hex");

  const guestTokenHash = guestToken
    ? createHash("sha256")
        .update(guestToken)
        .digest("hex")
    : null;

  return prisma.$transaction(
    async (tx) => {
      // Lock event row to prevent overbooking
      await tx.$queryRaw`
        SELECT id FROM pre_order_events
        WHERE id = ${eventId}
        FOR UPDATE
      `;

      const event = await tx.preOrderEvent.findUnique({
        where: {
          id: eventId,
        },

        include: {
          product: {
            select: {
              id: true,
              isAvailable: true,
              category: {
                select: {
                  isActive: true,
                },
              },
            },
          },
        },
      });

      if (!event) {
        throw new AppError(404, "Pre-order event not found");
      }

      if (event.status !== PreOrderEventStatus.ACTIVE) {
        throw new AppError(400, "This event is not active");
      }

      const now = new Date();

      if (now < event.bookingOpensAt) {
        throw new AppError(400, "Booking has not started yet");
      }

      if (now >= event.bookingClosesAt) {
        throw new AppError(400, "Booking has been closed");
      }

      if (
        !event.product.isAvailable ||
        !event.product.category.isActive
      ) {
        throw new AppError(400, "Event product is unavailable");
      }

      const availableQuantity =
        event.maxQuantity - event.reservedQuantity;

      if (payload.quantity > availableQuantity) {
        throw new AppError(
          409,
          `Only ${availableQuantity} portions are available`,
        );
      }

      // Calculate event price
      const priceCents = toCents(event.price.toFixed(2));

      const subtotalCents =
        priceCents * BigInt(payload.quantity);

      const zeroCents = 0n;

      if (subtotalCents > 9999999999n) {
        throw new AppError(400, "Order amount is too large");
      }

      // Create order
      const order = await tx.order.create({
        data: {
          orderNumber,

          orderType: OrderType.PRE_ORDER,
          preOrderEventId: event.id,

          userId: userId ?? null,
          guestTokenHash,

          customerName: payload.customerName,
          customerPhone: payload.customerPhone,
          deliveryAddress: payload.deliveryAddress,
          orderNote: payload.orderNote || null,

          subtotal: toMoney(subtotalCents),
          discountAmount: toMoney(zeroCents),
          deliveryCharge: toMoney(zeroCents),
          totalAmount: toMoney(subtotalCents),

          orderItems: {
            create: {
              productId: event.productId,
              productName: event.title,
              productPrice: event.price,
              quantity: payload.quantity,
              subtotal: toMoney(subtotalCents),
            },
          },

          payments: {
            create: {
              amount: toMoney(subtotalCents),
              paymentMethod: payload.paymentMethod,
              paymentStatus: PaymentStatus.PENDING,
            },
          },
        },

        select: {
          id: true,
          orderNumber: true,
          orderType: true,
          userId: true,

          customerName: true,
          customerPhone: true,
          deliveryAddress: true,

          subtotal: true,
          totalAmount: true,
          orderStatus: true,

          createdAt: true,

          orderItems: {
            select: {
              id: true,
              productId: true,
              productName: true,
              productPrice: true,
              quantity: true,
              subtotal: true,
            },
          },

          payments: {
            select: {
              id: true,
              amount: true,
              paymentMethod: true,
              paymentStatus: true,
            },
          },

          preOrderEvent: {
            select: {
              id: true,
              title: true,
              cookingDate: true,
            },
          },
        },
      });

      // Update event capacity
      await tx.preOrderEvent.update({
        where: {
          id: event.id,
        },
        data: {
          reservedQuantity: {
            increment: payload.quantity,
          },
        },
      });

      return {
        ...order,
        guestToken,
      };
    },
    {
      isolationLevel: "ReadCommitted",
    },
  );
};

// 8. Get Customer Reservations
const GetMyReservations = async (userId: string) => {
  return prisma.order.findMany({
    where: {
      userId,
      orderType: OrderType.PRE_ORDER,
    },

    include: {
      preOrderEvent: {
        select: {
          id: true,
          title: true,
          cookingDate: true,
          bookingClosesAt: true,
        },
      },

      orderItems: true,

      payments: {
        orderBy: {
          createdAt: "desc",
        },
        take: 1,
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });
};

// 9. Get Event Reservations - Admin
const GetEventReservations = async (eventId: string) => {
  const event = await prisma.preOrderEvent.findUnique({
    where: {
      id: eventId,
    },
  });

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return prisma.order.findMany({
    where: {
      preOrderEventId: eventId,
    },

    include: {
      orderItems: true,
      payments: true,
    },

    orderBy: {
      createdAt: "desc",
    },
  });
};

export const preOrderService = {
  CreatePreOrderEvent,
  GetAllPreOrderEvents,
  GetPreOrderEventById,
  UpdatePreOrderEvent,
  UpdatePreOrderEventStatus,
  DeletePreOrderEvent,
  CreatePreOrderReservation,
  GetMyReservations,
  GetEventReservations,
};
