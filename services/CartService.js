import { HttpStatusCodes } from "../constants/HttpStatusCodes.js";
import { Cart } from "../models/index.js";
import { ProductService } from "./index.js";

class CartService {
  constructor(productService = new ProductService()) {
    this.productService = productService;
  }

  // Get product details
  async getProduct(productId) {
    try {
      const product = await this.productService.getOneProductById(productId);
      if (!product) {
        throw new Error("Product not found", {
          cause: { status: HttpStatusCodes.NOT_FOUND },
        });
      }
      return product;
    } catch (error) {
      if (error.cause?.status) {
        throw error;
      }
      throw new Error(`Failed to fetch product: ${error.message}`, {
        cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
      });
    }
  }

  // Check if product exists in user's cart
  async getCartWithProduct(productId, userId) {
    try {
      const cart = await Cart.findOne({
        user: userId,
        "items.product": productId,
      }).populate("items.product");
      return cart;
    } catch (error) {
      throw new Error(`Failed to fetch cart: ${error.message}`, {
        cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
      });
    }
  }

  // Add product to cart
  async addToCart(productId, userId, quantity, price) {
    try {
      let cart = await Cart.findOne({ user: userId });

      if (!cart) {
        cart = new Cart({
          user: userId,
          items: [],
        });
      }

      const existingItemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (existingItemIndex >= 0) {
        cart.items[existingItemIndex].quantity += quantity;
        cart.items[existingItemIndex].price = price;
        cart.items[existingItemIndex].totalPrice = quantity * price;
      } else {
        cart.items.push({
          product: productId,
          quantity,
          price,
          totalPrice: quantity * price,
        });
      }

      await cart.save();
      const populatedCart = await Cart.findById(cart._id).populate(
        "items.product"
      );
      if (!populatedCart) {
        throw new Error("Failed to retrieve populated cart", {
          cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
        });
      }
      return populatedCart;
    } catch (error) {
      throw new Error(`Failed to add to cart: ${error?.message}`, {
        cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
      });
    }
  }

  // Update cart item quantity
  async updateCartItem(userId, productId, quantity, price) {
    try {
      const cart = await this.getCartWithProduct(productId, userId);

      const itemIndex = cart.items.findIndex(
        (item) => item.product.toString() === productId
      );

      if (quantity === 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[existingItemIndex].quantity += quantity;
        cart.items[existingItemIndex].price = price;
        cart.items[existingItemIndex].totalPrice = quantity * price;
      }

      await cart.save();
      const populatedCart = await Cart.findById(cart._id).populate(
        "items.product"
      );
      if (!populatedCart) {
        throw new Error("Failed to retrieve populated cart", {
          cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
        });
      }
      return populatedCart;
    } catch (error) {
      if (error.cause?.status) {
        throw error;
      }
      if (error.name === "ValidationError") {
        throw new Error(`Cart validation failed: ${error.message}`, {
          cause: { status: HttpStatusCodes.BAD_REQUEST },
        });
      }
      throw new Error(`Failed to update cart: ${error.message}`, {
        cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
      });
    }
  }

  // Remove item from cart
  async removeFromCart(userId, productId) {
    try {
      const cart = await this.getCartWithProduct(productId, userId);
      if (!cart) {
        throw new Error("Cart or item not found", {
          cause: { status: HttpStatusCodes.NOT_FOUND },
        });
      }

      cart.items = cart.items.filter(
        (item) => item.product.toString() !== productId
      );

      await cart.save();
      const populatedCart = await Cart.findById(cart._id).populate(
        "items.product"
      );
      if (!populatedCart) {
        throw new Error("Failed to retrieve populated cart", {
          cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
        });
      }
      return populatedCart;
    } catch (error) {
      if (error.cause?.status) {
        throw error;
      }
      throw new Error(`Failed to remove from cart: ${error.message}`, {
        cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
      });
    }
  }

  // Get user's cart
  async getCart(userId) {
    try {
      const cart = await Cart.findOne({ user: userId }).populate(
        "items.product"
      );
      if (!cart) {
        throw new Error("Cart not found", {
          cause: { status: HttpStatusCodes.NOT_FOUND },
        });
      }
      return cart;
    } catch (error) {
      if (error.cause?.status) {
        throw error;
      }
      throw new Error(`Failed to get cart: ${error.message}`, {
        cause: { status: HttpStatusCodes.INTERNAL_SERVER_ERROR },
      });
    }
  }
}

export default CartService;
