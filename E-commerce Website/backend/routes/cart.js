const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

// @route   GET api/cart
// @desc    Get user cart
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user.id }).populate({
      path: 'items.product',
      select: 'title price images stock'
    });
    
    if (!cart) {
      cart = new Cart({ user: req.user.id, items: [] });
      await cart.save();
    }
    
    res.json(cart);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/cart
// @desc    Add item to cart
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { productId, quantity, size, color } = req.body;
    
    // Validate product exists and is in stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ msg: 'Product not found' });
    }
    
    if (product.stock === 'out') {
      return res.status(400).json({ msg: 'Product is out of stock' });
    }
    
    let cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      // Create new cart if doesn't exist
      cart = new Cart({
        user: req.user.id,
        items: [{ product: productId, quantity, size, color }]
      });
    } else {
      // Check if item exists in cart
      const itemIndex = cart.items.findIndex(item => 
        item.product.toString() === productId && 
        item.size === size && 
        item.color === color
      );
      
      if (itemIndex > -1) {
        // Update quantity if item exists
        cart.items[itemIndex].quantity += quantity;
      } else {
        // Add new item
        cart.items.push({ product: productId, quantity, size, color });
      }
    }
    
    cart.updatedAt = Date.now();
    await cart.save();
    
    // Return populated cart
    cart = await Cart.findById(cart._id).populate({
      path: 'items.product',
      select: 'title price images stock'
    });
    
    res.json(cart);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/cart/:itemId
// @desc    Update cart item quantity
// @access  Private
router.put('/:itemId', auth, async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ msg: 'Cart not found' });
    }
    
    const itemIndex = cart.items.findIndex(item => 
      item._id.toString() === req.params.itemId
    );
    
    if (itemIndex === -1) {
      return res.status(404).json({ msg: 'Item not found in cart' });
    }
    
    cart.items[itemIndex].quantity = quantity;
    cart.updatedAt = Date.now();
    
    await cart.save();
    
    // Return populated cart
    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.product',
      select: 'title price images stock'
    });
    
    res.json(updatedCart);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/cart/:itemId
// @desc    Remove item from cart
// @access  Private
router.delete('/:itemId', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ msg: 'Cart not found' });
    }
    
    cart.items = cart.items.filter(item => 
      item._id.toString() !== req.params.itemId
    );
    
    cart.updatedAt = Date.now();
    await cart.save();
    
    // Return populated cart
    const updatedCart = await Cart.findById(cart._id).populate({
      path: 'items.product',
      select: 'title price images stock'
    });
    
    res.json(updatedCart);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/cart
// @desc    Clear cart
// @access  Private
router.delete('/', auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    
    if (!cart) {
      return res.status(404).json({ msg: 'Cart not found' });
    }
    
    cart.items = [];
    cart.updatedAt = Date.now();
    
    await cart.save();
    res.json(cart);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;