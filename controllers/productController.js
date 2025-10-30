const Product = require('../models/Product');

// @desc    Add new product
// @route   POST /api/products
// @access  Private (Farmer)
const addProduct = async (req, res) => {
  try {
    const { product_name, category, price_per_unit, quantity_available } = req.body;

    if (req.user.role !== 'Farmer' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to add products' });
    }

    const product = await Product.create({
      farmer: req.user._id,
      product_name,
      category,
      price_per_unit,
      quantity_available,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const products = await Product.find().populate('farmer', 'name email phone');
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Farmer or Admin)
const updateProduct = async (req, res) => {
  try {
    const { product_name, category, price_per_unit, quantity_available, image } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if the user is a farmer or admin
    if (req.user.role !== 'Farmer' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only farmers or admins can update products' });
    }

    // Check if user owns the product (unless admin)
    if (req.user.role !== 'Admin' && product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    // Update all fields if provided
    product.product_name = product_name || product.product_name;
    product.category = category || product.category;
    product.price_per_unit = price_per_unit || product.price_per_unit;
    product.quantity_available = quantity_available || product.quantity_available;
    if (image) {
      product.image = image;
    }

    const updatedProduct = await product.save();
    
    // Populate farmer details before sending response
    await updatedProduct.populate('farmer', 'name email phone');
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate('farmer', 'name email phone');
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private (Farmer or Admin)
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    
    // Check if the user is a farmer or admin
    if (req.user.role !== 'Farmer' && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Only farmers or admins can delete products' });
    }
    
    // Check if user owns the product (unless admin)
    if (req.user.role !== 'Admin' && product.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this product' });
    }
    
    await Product.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Product removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addProduct, getProducts, updateProduct, getProductById, deleteProduct };