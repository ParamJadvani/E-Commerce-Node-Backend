import { ZodError } from "zod";
import { HttpStatusCodes } from "../constants/HttpStatusCodes.js";
import { verifyToken } from "../utils/index.js";

export const AuthMiddleware = {
  validateData: (schema) => {
    return async (req, res, next) => {
      try {
        if (!req.body) {
          return res
            .status(HttpStatusCodes.BAD_REQUEST)
            .json({ success: false, message: "Request body is missing" });
        }
        await schema.parseAsync(req.body);
        next();
      } catch (error) {
        if (error instanceof ZodError) {
          const errorMessages = Array.isArray(error.issues)
            ? error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
              }))
            : [
                {
                  field: "Unknown Field Error",
                  message: "Unknown validation error",
                },
              ];

          return res.status(HttpStatusCodes.BAD_REQUEST).json({
            success: false,
            message: "Invalid data",
            details: errorMessages,
          });
        } else {
          return res.status(HttpStatusCodes.INTERNAL_SERVER_ERROR).json({
            success: false,
            message: "Internal Server Error",
            details: error.message,
          });
        }
      }
    };
  },
  decodeUser: (req, res, next) => {
    try {
      const authHeader = req.headers?.authorization;
      const token = authHeader?.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

      if (!token) {
        return res
          .status(HttpStatusCodes.UNAUTHORIZED)
          .json({ message: "Authorization token missing or malformed." });
      }

      const decodedToken = verifyToken(token);
      req.user = decodedToken;
      next();
    } catch (error) {
      console.error("Token verification failed:", error);
      res
        .status(HttpStatusCodes.UNAUTHORIZED)
        .json({ message: "Invalid or expired token." });
    }
  },
  authorizedUser: (req, res, next) => {
    try {
      if (req.user) {
        return next();
      }
      
      res
        .status(HttpStatusCodes.UNAUTHORIZED)
        .json({ message: "You're unauthorized." });
    } catch (error) {
      console.error("Authorization error:", error);
      res
        .status(HttpStatusCodes.INTERNAL_SERVER_ERROR)
        .json({ message: "Something went wrong." });
    }
  },
};
