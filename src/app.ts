import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Request, type Response } from "express";

import { config } from "./config/index.ts";
import { globalErrorHandler } from "./middleware/global-error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { authRoutes } from "./modules/auth/auth.route.ts";
import { userRoutes } from "./modules/user/user.route.ts";
import { categoryRoutes } from "./modules/category/category.route.ts";
import { productRoutes } from "./modules/product/product.route.ts";
import { orderRoutes } from "./modules/order/order.route.ts";
import { paymentRoutes } from "./modules/payment/payment.route.ts";
import { couponRoutes } from "./modules/coupon/coupon.route.ts";
import { wishlistRoutes } from "./modules/wishlist/wishlist.route.ts";
import { restaurantSettingRoutes } from "./modules/restaurant-setting/restaurant-setting.route.ts";
import { preOrderRoutes } from "./modules/pre-order/pre-order.route.ts";
import { reportRoutes } from "./modules/report/report.route.ts";
import { contentPageRoutes } from "./modules/content-page/content-page.route.ts";

const app = express();

const frontendUrlValue = config.frontend_url;

if (!frontendUrlValue) {
  throw new Error("FRONTEND_URL is not configured");
}

const frontendUrl = new URL(frontendUrlValue);

const wwwFrontendUrl = new URL(frontendUrl.toString());

if (!wwwFrontendUrl.hostname.startsWith("www.")) {
  wwwFrontendUrl.hostname = `www.${wwwFrontendUrl.hostname}`;
}

const allowedOrigins = [frontendUrl.origin, wwwFrontendUrl.origin];

export const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests from Postman or server-to-server requests
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },

  credentials: true,
};
// app.use(cors({ origin: config.frontend_url, credentials: true }));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/", (_req: Request, res: Response) => {
  res.json({ success: true, message: "API is running" });
});

//
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/coupons", couponRoutes);
app.use("/api/v1/wishlists", wishlistRoutes);
app.use("/api/v1/restaurant-settings", restaurantSettingRoutes);
app.use("/api/v1/pre-orders", preOrderRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/content-pages", contentPageRoutes);

app.use(notFound);
app.use(globalErrorHandler);

export default app;
