const Cart = require("../models/Cart");

const ensureCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

exports.getCart = async (req, res) => {
  try {
    const cart = await ensureCart(req.user.id);
    const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return res.status(200).json({ success: true, data: { items: cart.items, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to get cart", error: err.message });
  }
};

exports.addItem = async (req, res) => {
  try {
    const { productId, title, price, image, qty } = req.body;
    if (!productId || !title || typeof price !== "number") {
      return res.status(400).json({ success: false, message: "productId, title, price are required" });
    }
    const userId = req.user.id;
    const cart = await ensureCart(userId);
    const existing = cart.items.find((i) => i.productId === productId);
    const addQty = Math.max(1, Number(qty || 1));
    if (existing) {
      existing.qty += addQty;
      if (image) existing.image = image;
      if (title) existing.title = title;
      if (typeof price === "number") existing.price = price;
    } else {
      cart.items.push({ productId, title, price, image, qty: addQty });
    }
    await cart.save();
    const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return res.status(200).json({ success: true, data: { items: cart.items, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to add item", error: err.message });
  }
};

exports.updateQty = async (req, res) => {
  try {
    const { productId } = req.params;
    const { qty } = req.body;
    if (!productId || typeof qty !== "number") {
      return res.status(400).json({ success: false, message: "productId param and qty number required" });
    }
    const cart = await ensureCart(req.user.id);
    const idx = cart.items.findIndex((i) => i.productId === productId);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: "Item not in cart" });
    }
    if (qty <= 0) {
      cart.items.splice(idx, 1);
    } else {
      cart.items[idx].qty = qty;
    }
    await cart.save();
    const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return res.status(200).json({ success: true, data: { items: cart.items, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to update quantity", error: err.message });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await ensureCart(req.user.id);
    const before = cart.items.length;
    cart.items = cart.items.filter((i) => i.productId !== productId);
    if (cart.items.length === before) {
      return res.status(404).json({ success: false, message: "Item not in cart" });
    }
    await cart.save();
    const total = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    return res.status(200).json({ success: true, data: { items: cart.items, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to remove item", error: err.message });
  }
};

exports.clear = async (req, res) => {
  try {
    const cart = await ensureCart(req.user.id);
    cart.items = [];
    await cart.save();
    return res.status(200).json({ success: true, data: { items: [], total: 0 } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Failed to clear cart", error: err.message });
  }
};
