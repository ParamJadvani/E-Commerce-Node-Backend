import { BaseController } from "../common/BaseController.js";
import { HttpStatusCodes } from "../constants/HttpStatusCodes.js";
import { CartService } from "../services/index.js";

class CartController extends BaseController {
  constructor(cartService = new CartService()) {
    super();
    this.cartService = cartService;
  }

  // Add product to cart
  addToCart = async (req, res) => {
    const { productId, quantity = 1, price } = req.body;
    const userId = req.user.id;

    if (!productId) {
      return this._sendError(
        res,
        HttpStatusCodes.BAD_REQUEST,
        "Invalid product ID"
      );
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return this._sendError(
        res,
        HttpStatusCodes.BAD_REQUEST,
        "Quantity must be a greater than 1"
      );
    }
    if (!price || typeof price !== "number" || price <= 0) {
      return this._sendError(
        res,
        HttpStatusCodes.BAD_REQUEST,
        "Price must be a greater than 1"
      );
    }

    try {
      const cart = await this.cartService.addToCart(
        productId,
        userId,
        quantity,
        price
      );
      return this._sendSuccess(
        res,
        HttpStatusCodes.CREATED,
        cart,
        "Product added to cart successfully"
      );
    } catch (error) {
      if (error.cause?.status) {
        return this._sendError(res, error.cause.status, error.message);
      }
      return this._sendError(
        res,
        HttpStatusCodes.INTERNAL_SERVER_ERROR,
        `Failed to add to cart: ${error.message}`
      );
    }
  };

  updateCartItem = async (req, res) => {
    const { quantity, price } = req.body;
    const productId = req.params?.id;
    const userId = req.user.id;

    if (!productId) {
      return this._sendError(
        res,
        HttpStatusCodes.BAD_REQUEST,
        "Invalid product ID"
      );
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
      return this._sendError(
        res,
        HttpStatusCodes.BAD_REQUEST,
        "Quantity must be a non-negative integer"
      );
    }
    if (!price || typeof price !== "number" || price <= 0) {
      return this._sendError(
        res,
        HttpStatusCodes.BAD_REQUEST,
        "Price must be a positive number"
      );
    }

    try {
      const cart = await this.cartService.updateCartItem(
        userId,
        productId,
        quantity,
        price
      );
      return this._sendSuccess(res, 200, cart, "Cart updated successfully");
    } catch (error) {
      if (error.cause?.status) {
        return this._sendError(res, error.cause.status, error.message);
      }
      return this._sendError(
        res,
        HttpStatusCodes.INTERNAL_SERVER_ERROR,
        `Failed to update cart: ${error.message}`
      );
    }
  };

  removeFromCart = async (req, res) => {
    const productId = req.params?.id;
    const userId = req.user.id;

    if (!productId) {
      return this._sendError(
        res,
        HttpStatusCodes.BAD_REQUEST,
        "Invalid product ID"
      );
    }

    try {
      const cart = await this.cartService.removeFromCart(userId, productId);
      return this._sendSuccess(
        res,
        HttpStatusCodes.OK,
        cart,
        "Product removed from cart successfully"
      );
    } catch (error) {
      if (error.cause?.status) {
        return this._sendError(res, error.cause.status, error.message);
      }
      return this._sendError(
        res,
        HttpStatusCodes.INTERNAL_SERVER_ERROR,
        `Failed to remove from cart: ${error.message}`
      );
    }
  };

  getCart = async (req, res) => {
    const userId = req.user._id;

    try {
      const cart = await this.cartService.getCart(userId);
      return this._sendSuccess(
        res,
        HttpStatusCodes.OK,
        cart,
        "Cart retrieved successfully"
      );
    } catch (error) {
      if (error.cause?.status) {
        return this._sendError(res, error.cause.status, error.message);
      }
      return this._sendError(
        res,
        HttpStatusCodes.INTERNAL_SERVER_ERROR,
        `Failed to get cart: ${error.message}`
      );
    }
  };
}

export default CartController;
