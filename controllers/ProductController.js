import { BaseController } from "../common/BaseController.js";
import { ProductService } from "../services/index.js";
import { HttpStatusCodes } from "../constants/HttpStatusCodes.js";

class ProductController extends BaseController {
  constructor(productService = new ProductService()) {
    super();
    this.service = productService;
  }

  getProducts = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const result = await this.service.getProducts(page, limit);

    return this._sendSuccess(res, HttpStatusCodes.OK, result);
  };

  getProductById = async (req, res) => {
    const { id } = req.params;
    const product = await this.service.getOneProductById(id);
    if (!product) {
      return this._sendError(
        res,
        HttpStatusCodes.NOT_FOUND,
        "Product not found."
      );
    }
    return this._sendSuccess(res, HttpStatusCodes.OK, { product });
  };
}

export default ProductController;
