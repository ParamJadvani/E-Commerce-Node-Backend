import { HttpStatusCodes } from "../constants/HttpStatusCodes.js";
import { Router } from "express";
import AuthRouter from "./AuthRoutes.js";
import ProductRoutes from "./ProductRoutes.js";
import CartRoutes from "./CartRoutes.js";
import { AuthMiddleware } from "../middleware/AuthMiddleware.js";

const router = Router();

router.get("/", (_, res) =>
  res.status(200).send({ message: "Welcome to Project" })
);

router.use("/user", AuthRouter);
router.use("/products", ProductRoutes);
router.use(
  "/cart",
  AuthMiddleware.decodeUser,
  AuthMiddleware.validateData,
  CartRoutes
);

// Catch-all for unknown API routes
router.use((req, res) => {
  res.status(HttpStatusCodes.NOT_FOUND).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

export default router;
