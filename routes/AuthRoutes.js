import { Router } from "express";
import { AuthController } from "../controllers/index.js";
import { AuthMiddleware } from "../middleware/AuthMiddleware.js";
import { loginSchema, registerSchema } from "../validators/AuthSchema.js";

const router = Router();
const authController = new AuthController();

// router.get("/checkData", AuthMiddleware.decodeUser, async (req, res) => {
//   res.send(req.user);
// });

router.post(
  "/register",
  AuthMiddleware.validateData(registerSchema),
  authController.handleRequest(authController.registerUser)
);

router.post(
  "/login",
  AuthMiddleware.validateData(loginSchema),
  authController.handleRequest(authController.loginUser)
);

export default router;
