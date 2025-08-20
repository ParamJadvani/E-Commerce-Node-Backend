import { EmailVerificationService } from "./index.js";
import { User } from "../models/index.js";

class AuthService {
  constructor(emailVerificationService = new EmailVerificationService()) {
    this.emailVerificationService = emailVerificationService;
  }

  getUser = async (data = {}) => await User.findOne(data);

  getUserById = async (id) => await User.findById(id);

  createNewUser = async (data) => await User.create(data);

  updateUser = async (id, data = {}) => await User.findByIdAndUpdate(id, data);

  deleteUser = async (id) => await User.findByIdAndDelete(id);
}

export default AuthService;
