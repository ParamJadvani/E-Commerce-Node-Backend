import { BaseController } from "../common/BaseController.js";
import { AuthService } from "../services/index.js";
import {
  generateToken,
  hashedString,
  verifyHashedString,
} from "../utils/index.js";
import { HttpStatusCodes } from "../constants/HttpStatusCodes.js";

class AuthController extends BaseController {
  constructor(authService = new AuthService()) {
    super();
    this.service = authService;
  }

  registerUser = async (req, res) => {
    const { name, email, password, phone } = req.body;

    const existing = await this.service.getUser({ email });
    if (existing) {
      return this._sendError(
        res,
        HttpStatusCodes.CONFLICT,
        "Email already registered."
      );
    }

    const hashedPassword = await hashedString(password);

    const newUser = await this.service.createNewUser({
      name,
      email,
      password: hashedPassword,
      phone,
    });

    // Try to send verification email, but don't fail registration if sending fails
    let emailMessage = "";
    try {
      await this.service.emailVerificationService.sendVerificationEmail(
        newUser
      );
      emailMessage =
        "A verification email has been sent. Please check your inbox or spam folder to verify your account.";
    } catch (err) {
      console.error("Verification email send failed:", err?.message ?? err);
      emailMessage =
        "Your account was created, but we couldn’t send the verification email. Please try resending the verification email from your account settings.";
    }

    // create an auth token for immediate use (optional)
    const tokenPayload = {
      id: newUser._id,
      email: newUser.email,
      role: newUser.role,
      isEmailVerified: newUser.isEmailVerified,
    };

    const token = generateToken(tokenPayload);

    return this._sendSuccess(
      res,
      HttpStatusCodes.CREATED,
      { token },
      "User registered successfully."
    );
  };

  loginUser = async (req, res) => {
    const { email, password } = req.body;

    const userData = await this.service.getUser({ email });
    if (!userData) {
      return this._sendError(
        res,
        HttpStatusCodes.NOT_FOUND,
        "Email was not found."
      );
    }

    const isCorrectPassword = await verifyHashedString(
      userData.password,
      password
    );
    if (!isCorrectPassword) {
      return this._sendError(
        res,
        HttpStatusCodes.UNAUTHORIZED,
        "Invalid credentials."
      );
    }

    const token = generateToken({
      id: userData._id,
      email: userData.email,
      isEmailVerified: userData.isEmailVerified,
      role: userData.role,
    });

    return this._sendSuccess(
      res,
      HttpStatusCodes.OK,
      { token },
      "User Login successfully."
    );
  };
}

export default AuthController;
