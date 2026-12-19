
import cors from "cors";
import { config } from "./index.ts";



const frontendUrlValue = config.frontend_url;

if (!frontendUrlValue) {
  throw new Error("FRONTEND_URL is not configured");
}

const frontendUrl = new URL(frontendUrlValue);

const wwwFrontendUrl = new URL(frontendUrl.toString());

if (!wwwFrontendUrl.hostname.startsWith("www.")) {
  wwwFrontendUrl.hostname = `www.${wwwFrontendUrl.hostname}`;
}

const allowedOrigins = [
  frontendUrl.origin,
  wwwFrontendUrl.origin,
];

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