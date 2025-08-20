import { Router } from "express";
import { ProductController } from "../controllers/index.js";

const router = Router();
const productController = new ProductController();

router.get("/", productController.handleRequest(productController.getProducts));

router.get(
  "/:id",
  productController.handleRequest(productController.getProductById)
);

export default router;
