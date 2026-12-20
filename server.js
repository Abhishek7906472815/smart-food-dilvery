import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  category: String,
  image: String,
  rating: { type: Number, default: 4.5 },
  isVeg: { type: Boolean, default: true }
}, { timestamps: true });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true }
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{
    food: { type: mongoose.Schema.Types.ObjectId, ref: "Food" },
    name: String,
    price: Number,
    quantity: Number
  }],
  total: Number,
  address: String,
  status: { type: String, default: "Placed" }
}, { timestamps: true });

const Food = mongoose.model("Food", foodSchema);
const User = mongoose.model("User", userSchema);
const Order = mongoose.model("Order", orderSchema);

const demoFoods = [
  { name:"Classic Veg Burger", description:"Crispy patty, fresh lettuce and house sauce.", price:149, category:"Burgers", image:"https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900", rating:4.7, isVeg:true },
  { name:"Margherita Pizza", description:"Italian tomatoes, mozzarella and fresh basil.", price:249, category:"Pizza", image:"https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900", rating:4.8, isVeg:true },
  { name:"Paneer Tikka Bowl", description:"Smoky paneer, rice, salad and mint chutney.", price:199, category:"Indian", image:"https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=900", rating:4.6, isVeg:true },
  { name:"Masala Dosa", description:"Golden dosa served with sambar and chutneys.", price:129, category:"Indian", image:"https://images.unsplash.com/photo-1589301760014-d929f3979azuje?w=900", rating:4.5, isVeg:true },
  { name:"Chocolate Brownie", description:"Warm fudgy brownie with rich chocolate.", price:99, category:"Desserts", image:"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900", rating:4.9, isVeg:true },
  { name:"Cold Coffee", description:"Chilled creamy coffee, freshly blended.", price:119, category:"Drinks", image:"https://images.unsplash.com/photo-1461988625982-7e46a099bf4f?w=900", rating:4.4, isVeg:true }
];

function auth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ message: "Please log in first." });
  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).id;
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please log in again." });
  }
}

app.get("/", (_req, res) => res.send("Smart Food Delivery API is running."));
app.get("/api/health", (_req, res) => res.json({ success: true, database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));

app.get("/api/foods", async (_req, res) => {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });
    res.json(foods.length ? foods : demoFoods.map((f, i) => ({ ...f, _id: `demo-${i}` })));
  } catch {
    res.json(demoFoods.map((f, i) => ({ ...f, _id: `demo-${i}` })));
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: "Enter name, email and a password of at least 6 characters." });
    if (await User.findOne({ email })) return res.status(409).json({ message: "Email is already registered." });
    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hash });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) { res.status(500).json({ message: "Could not create account.", error: e.message }); }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password)))
      return res.status(401).json({ message: "Incorrect email or password." });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) { res.status(500).json({ message: "Login failed.", error: e.message }); }
});

app.post("/api/orders", auth, async (req, res) => {
  try {
    const { items, address } = req.body;
    if (!Array.isArray(items) || !items.length || !address?.trim())
      return res.status(400).json({ message: "Add items and delivery address." });
    const cleanItems = items.map(i => ({
      food: String(i.id).startsWith("demo-") ? undefined : i.id,
      name: i.name, price: Number(i.price), quantity: Number(i.quantity)
    }));
    if (cleanItems.some(i => !i.name || i.price <= 0 || i.quantity < 1))
      return res.status(400).json({ message: "Invalid cart items." });
    const total = cleanItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = await Order.create({ user: req.userId, items: cleanItems, total, address });
    res.status(201).json({ message: "Order placed successfully!", order });
  } catch (e) { res.status(500).json({ message: "Could not place order.", error: e.message }); }
});

app.get("/api/orders/my", auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (e) { res.status(500).json({ message: "Could not load orders.", error: e.message }); }
});

const PORT = process.env.PORT || 5000;
async function start() {
  if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing. Create backend/.env using .env.example.");
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully.");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error("Check backend/.env and your Atlas Network Access settings.");
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));
}
start();
