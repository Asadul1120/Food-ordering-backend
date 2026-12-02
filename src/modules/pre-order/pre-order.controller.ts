
import type { RequestHandler } from "express";

import { catchAsync } from "../../utils/catchAsync.ts";
import apiResponse from "../../utils/apiResponse.ts";
import { AppError } from "../../utils/AppError.ts";

import { preOrderService } from "./pre-order.service.ts";

const CreatePreOrderEvent: RequestHandler = catchAsync(
  async (req, res) => {
    const event = await preOrderService.CreatePreOrderEvent(
      req.body,
    );

    apiResponse(res, {
      statusCode: 201,
      success: true,
      message: "Pre-order event created successfully",
      data: event,
    });
  },
);

const GetAllPreOrderEvents: RequestHandler = catchAsync(
  async (_req, res) => {
    const events =
      await preOrderService.GetAllPreOrderEvents();

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Pre-order events retrieved successfully",
      data: events,
    });
  },
);

const GetAdminPreOrderEvents: RequestHandler = catchAsync(
  async (_req, res) => {
    const events =
      await preOrderService.GetAllPreOrderEvents(true);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Admin pre-order events retrieved successfully",
      data: events,
    });
  },
);

const GetPreOrderEventById: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;

    const event = await preOrderService.GetPreOrderEventById(
      id as string,
    );

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Pre-order event retrieved successfully",
      data: event,
    });
  },
);

const UpdatePreOrderEvent: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;

    const event = await preOrderService.UpdatePreOrderEvent(
      id as string,
      req.body,
    );

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Pre-order event updated successfully",
      data: event,
    });
  },
);

const UpdatePreOrderEventStatus: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;

    const event =
      await preOrderService.UpdatePreOrderEventStatus(
        id as string,
        req.body.status,
      );

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Pre-order event status updated successfully",
      data: event,
    });
  },
);

const DeletePreOrderEvent: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;

    const event = await preOrderService.DeletePreOrderEvent(
      id as string,
    );

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Pre-order event deleted successfully",
      data: event,
    });
  },
);

// Customer and Guest Reservation
const CreatePreOrderReservation: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;

    const order =
      await preOrderService.CreatePreOrderReservation(
        id as string,
        req.body,
        req.user?.id,
        req.user?.role,
      );

    apiResponse(res, {
      statusCode: 201,
      success: true,
      message: "Pre-order reservation created successfully",
      data: order,
    });
  },
);

// Customer Reservations
const GetMyReservations: RequestHandler = catchAsync(
  async (req, res) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError(401, "Please login first");
    }

    const reservations =
      await preOrderService.GetMyReservations(userId);

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Your reservations retrieved successfully",
      data: reservations,
    });
  },
);

// Admin Event Reservations
const GetEventReservations: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;

    const reservations =
      await preOrderService.GetEventReservations(
        id as string,
      );

    apiResponse(res, {
      statusCode: 200,
      success: true,
      message: "Event reservations retrieved successfully",
      data: reservations,
    });
  },
);

export const preOrderController = {
  CreatePreOrderEvent,
  GetAllPreOrderEvents,
  GetAdminPreOrderEvents,
  GetPreOrderEventById,
  UpdatePreOrderEvent,
  UpdatePreOrderEventStatus,
  DeletePreOrderEvent,
  CreatePreOrderReservation,
  GetMyReservations,
  GetEventReservations,
};
