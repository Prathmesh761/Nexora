const express = require("express");
const { signup, login, me } = require("../controllers/authController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", protect, me);

// Method not allowed guards
router.get("/signup", (req, res) => res.status(405).json({ success: false, message: "Method Not Allowed" }));
router.get("/login", (req, res) => res.status(405).json({ success: false, message: "Method Not Allowed" }));

module.exports = router;
