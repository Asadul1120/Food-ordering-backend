// import { NextFunction, Request, Response } from "express";
// import { JwtPayload } from "jsonwebtoken";
// import { prisma } from "../lib/prisma.js";
// import { catchAsync } from "../utils/catchAsync.js";
// import { verifyToken } from "../utils/token.ts";
// import { AppError } from "../utils/AppError.ts";
// import httpStatus from "http-status-codes";
// import { UserRole } from "../generated/prisma/enums.ts";

// const Auth = (...requiredRoles: UserRole[]) => {
//   return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
//     // Get Token
//     const token = req.cookies?.accessToken
//       ? req.cookies.accessToken
//       : req.headers.authorization?.startsWith("Bearer ")
//         ? req.headers.authorization.split(" ")[1]
//         : req.headers.authorization;

//     if (!token) {
//       throw new AppError(httpStatus.BAD_REQUEST, "Access token not found.");
//     }

//     // Verify Token
//     const verifiedToken = verifyToken(token) as JwtPayload;
//     const { userId } = verifiedToken;

//     if (!userId) {
//       throw new AppError(httpStatus.BAD_REQUEST, "Invalid access token.");
//     }

//     // Check User
//     const user = await prisma.user.findUnique({
//       where: {
//         id: userId,
//       },

//       select: {
//         id: true,
//         name: true,
//         email: true,
//         role: true,
//         isActive: true,
//       },
//     });

//     if (!user) {
//       throw new AppError(httpStatus.NOT_FOUND, "User not found.");
//     }

//     // Check User Status
//     if (!user.isActive) {
//       throw new AppError(httpStatus.FORBIDDEN, "Your account has not active.");
//     }

//     // Check Role
//     if (requiredRoles.length && !requiredRoles.includes(user.role)) {
//       throw new AppError(httpStatus.FORBIDDEN, "You are not access .");
//     }

//     // Set User
//     req.user = {
//       id: user.id,
//       name: user.name,
//       email: user.email,
//       role: user.role,
//       isActive: user.isActive,
//     };

//     next();
//   });
// };

// export default Auth;

import { NextFunction, Request, Response } from "express";
import { JwtPayload } from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { catchAsync } from "../utils/catchAsync.js";
import { verifyToken } from "../utils/token.ts";
import { AppError } from "../utils/AppError.ts";
import httpStatus from "http-status-codes";
import { UserRole } from "../generated/prisma/enums.ts";

const Auth = (...requiredRoles: UserRole[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    // Get Token
    const token = req.cookies?.accessToken
      ? req.cookies.accessToken
      : req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : req.headers.authorization;

    if (!token) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Access token not found.");
    }

    // Verify Token
    let verifiedToken: string | JwtPayload;

    try {
      verifiedToken = verifyToken(token);
    } catch {
      throw new AppError(
        httpStatus.UNAUTHORIZED,
        "Invalid or expired access token",
      );
    }

    if (
      typeof verifiedToken === "string" ||
      verifiedToken.tokenType !== "access" ||
      typeof verifiedToken.userId !== "string"
    ) {
      throw new AppError(httpStatus.UNAUTHORIZED, "Invalid access token");
    }

    const { userId } = verifiedToken;

    // Check User
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new AppError(httpStatus.NOT_FOUND, "User not found.");
    }

    // Check User Status
    if (!user.isActive) {
      throw new AppError(httpStatus.FORBIDDEN, "Your account has not active.");
    }
    // Check whether the user's role has changed
    if (verifiedToken.role !== user.role) {
      throw new AppError(401, "Role changed. Please log in again");
    }

    // Check Role
    if (requiredRoles.length && !requiredRoles.includes(user.role)) {
      throw new AppError(httpStatus.FORBIDDEN, "You are not access .");
    }

    // Set User
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    };

    next();
  });
};

export default Auth;
