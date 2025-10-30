const ProductOrder = require('../models/ProductOrder');
const Product = require('../models/Product');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Buyer)
const createOrder = async (req, res) => {
  try {
    const { product, quantity, total_price } = req.body;

    // Check if user is a buyer
    if (req.user.role !== 'Buyer') {
      return res.status(403).json({ message: 'Only buyers can create orders' });
    }

    // Check product availability
    const productDoc = await Product.findById(product);
    if (!productDoc) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Validate quantity
    if (!quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Invalid quantity' });
    }

    // Check stock availability
    if (productDoc.quantity_available < quantity) {
      return res.status(400).json({ message: 'Insufficient product quantity. Only ' + productDoc.quantity_available + ' units available.' });
    }

    // Validate total price
    const expectedPrice = productDoc.price_per_unit * quantity;
    if (total_price !== expectedPrice) {
      return res.status(400).json({ message: 'Invalid total price' });
    }

    const order = await ProductOrder.create({
      product,
      buyer: req.user._id,
      quantity,
      total_price,
    });

    // Update product quantity
    productDoc.quantity_available -= quantity;
    await productDoc.save();

    // Populate the order with product and buyer details
    await order.populate('product');
    await order.populate('buyer', 'name email phone');

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    let orders;
    if (req.user.role === 'Admin') {
      orders = await ProductOrder.find();
      await ProductOrder.populate(orders, [
        { path: 'product' },
        { path: 'buyer', select: 'name email phone' }
      ]);
    } else if (req.user.role === 'Buyer') {
      orders = await ProductOrder.find({ buyer: req.user._id });
      await ProductOrder.populate(orders, [
        { path: 'product' },
        { path: 'buyer', select: 'name email phone' }
      ]);
    } else if (req.user.role === 'Farmer') {
      const products = await Product.find({ farmer: req.user._id });
      const productIds = products.map(product => product._id);
      orders = await ProductOrder.find({ product: { $in: productIds } });
      await ProductOrder.populate(orders, [
        { path: 'product' },
        { path: 'buyer', select: 'name email phone' }
      ]);
    }
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await ProductOrder.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    await order.populate('product');

    // Only admin, buyer who created the order, or farmer who owns the product can update
    const product = await Product.findById(order.product);
    if (req.user.role !== 'Admin' && 
        order.buyer.toString() !== req.user._id.toString() && 
        product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this order' });
    }

    if (status === 'Cancelled' && order.status !== 'Cancelled') {
      // Restore product quantity if order is cancelled
      const product = await Product.findById(order.product);
      product.quantity_available += order.quantity;
      await product.save();
    }

    order.status = status;
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await ProductOrder.findById(req.params.id).populate([
      { path: 'product' },
      { path: 'buyer', select: 'name email phone' }
    ]);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Check authorization
    const product = await Product.findById(order.product._id);
    if (req.user.role !== 'Admin' && 
        order.buyer._id.toString() !== req.user._id.toString() && 
        product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private (Admin only)
const deleteOrder = async (req, res) => {
  try {
    const order = await ProductOrder.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Only admins can delete orders
    if (req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only admins can delete orders' });
    }
    
    // Restore product quantity if order was not completed or cancelled
    if (!['Completed', 'Cancelled'].includes(order.status)) {
      const product = await Product.findById(order.product);
      if (product) {
        product.quantity_available += order.quantity;
        await product.save();
      }
    }
    
    await ProductOrder.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Order removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createOrder, getOrders, updateOrderStatus, getOrderById, deleteOrder };