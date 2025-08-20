import { Product } from "../models/index.js";

class ProductService {
  getProducts = async (page = 1, limit = 10) => {
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      Product.find({}).skip(skip).limit(limit),
      Product.countDocuments(),
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  };

  getOneProductById = async (id) => await Product.findById(id);
}

export default ProductService;
