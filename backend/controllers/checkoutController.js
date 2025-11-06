const Cart = require("../models/Cart");
const Order = require("../models/Order");
const nodemailer = require("nodemailer");

const buildTransporter = () => {
  // Uses SMTP creds from env. If not present, return null so we can noop email.
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !SMTP_FROM) return null;
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: String(SMTP_SECURE || "false").toLowerCase() === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return { transporter, from: SMTP_FROM };
};

exports.checkout = async (req, res) => {
  try {
    const userId = req.user.id;
    let { name, email } = req.body;

    name = typeof name === "string" ? name.trim() : "";
    email = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!name || !email) {
      return res.status(400).json({ success: false, message: "name and email are required" });
    }

    const cart = await Cart.findOne({ user: userId });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    const items = cart.items.map((i) => ({
      productId: i.productId,
      title: i.title,
      price: i.price,
      image: i.image,
      qty: i.qty,
      subtotal: i.price * i.qty,
    }));
    const total = items.reduce((sum, i) => sum + i.subtotal, 0);

    const order = await Order.create({ user: userId, name, email, items, total });

    // Clear cart after order creation
    cart.items = [];
    await cart.save();

    // Try to send email; do not fail checkout if email fails
    let previewUrl = null;
    try {
      let tx = buildTransporter();
      if (!tx) {
        // Ethereal fallback for development preview
        const testAccount = await nodemailer.createTestAccount();
        const transporter = nodemailer.createTransport({
          host: testAccount.smtp.host,
          port: testAccount.smtp.port,
          secure: testAccount.smtp.secure,
          auth: { user: testAccount.user, pass: testAccount.pass },
        });
        tx = { transporter, from: `Mock E-Com <${testAccount.user}>` };
      }
      const itemLines = items
        .map((i) => `${i.title} x ${i.qty} = ₹${i.subtotal.toLocaleString("en-IN")}`)
        .join("\n");
      const info = await tx.transporter.sendMail({
        from: tx.from,
        to: email,
        subject: `Order Confirmation #${order._id}`,
        text: `Thank you for your order, ${name}!\n\nItems:\n${itemLines}\n\nTotal: ₹${total.toLocaleString("en-IN")}\n\nOrder ID: ${order._id}`,
      });
      previewUrl = nodemailer.getTestMessageUrl(info) || null;
    } catch (mailErr) {
      console.warn("Checkout email failed:", mailErr.message);
    }

    return res.status(201).json({ success: true, message: "Order created", data: { order, previewUrl } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Checkout failed", error: err.message });
  }
};
