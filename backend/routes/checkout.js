const express = require("express");
const { protect } = require("../middleware/auth");
const { checkout } = require("../controllers/checkoutController");

const router = express.Router();

router.post("/", protect, checkout);

module.exports = router;
