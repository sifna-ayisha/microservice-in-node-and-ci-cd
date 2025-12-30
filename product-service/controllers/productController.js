const Product = require('../models/productmodel');

exports.create = async (req, res, sendJSON) => {
  try {
    const product = await Product.create(req.body);
    sendJSON(res, 201, product);
  } catch (error) {
    sendJSON(res, 500, { message: 'Error creating product', error: error.message });
  }
};

exports.list = async (req, res, sendJSON) => {
  try {
    const products = await Product.find();
    sendJSON(res, 200, products);
  } catch (error) {
    sendJSON(res, 500, { message: 'Error fetching products', error: error.message });
  }
};
