import nodemailer from "nodemailer";
import { config } from "../config/index.ts";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config.smtp_user,
    pass: config.smtp_password,
  },
});



// import nodemailer from "nodemailer";
// import { config } from "../config/index.ts";

// export const transporter = nodemailer.createTransport({
//   host: "node5.balancedserver.com",
//   port: 465,
//   secure: true,
//   auth: {
//     user: config.smtp_user,
//     pass: config.smtp_password,
//   },
// });
