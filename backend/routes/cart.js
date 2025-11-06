const express = require("express");
const { protect } = require("../middleware/auth");
const { getCart, addItem, updateQty, removeItem, clear } = require("../controllers/cartController");

const router = express.Router();

router.use(protect);

// Get current user's cart
router.get("/", getCart);

// Add item to cart
router.post("/add", addItem);

// Update quantity for a specific productId
router.patch("/:productId", updateQty);

// Remove a specific productId
router.delete("/:productId", removeItem);

// Clear cart
router.delete("/", clear);

module.exports = router;
