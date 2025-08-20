import { Router } from "express";
import { CartController } from "../controllers/index.js";

const router = Router();
const cartController = new CartController();

router.get("/", cartController.handleRequest(cartController.getCart));

router.post("/add", cartController.handleRequest(cartController.addToCart));

router.patch(
  "/update/:id",
  cartController.handleRequest(cartController.updateCartItem)
);

router.delete(
  "delete/:id",
  cartController.handleRequest(cartController.removeFromCart)
);

export default router;
