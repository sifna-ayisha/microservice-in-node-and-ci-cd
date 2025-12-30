const Order = require('../models/ordermodel');

exports.create = async (req, res, sendJSON) => {
  try {
    const order = await Order.create(req.body);
    sendJSON(res, 201, order);
  } catch (error) {
    sendJSON(res, 500, { message: 'Error creating order', error: error.message });
  }
};

exports.list = async (req, res, sendJSON) => {
  try {
    const orders = await Order.find();
    sendJSON(res, 200, orders);
  } catch (error) {
    sendJSON(res, 500, { message: 'Error fetching orders', error: error.message });
  }
};
