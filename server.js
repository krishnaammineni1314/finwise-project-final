const bcrypt = require("bcrypt");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

/* ================= MONGODB ================= */
mongoose.connect("mongodb+srv://krishnaammineni:Krishna%401%2323@cluster0.c1duikr.mongodb.net/finwise?retryWrites=true&w=majority")
.then(() => console.log("MongoDB connected"))
.catch(err => console.log("MongoDB Error:", err));

/* ================= MIDDLEWARE ================= */

app.use(cors());
app.use(express.json());

/* ================= USER SCHEMA ================= */

const userSchema = new mongoose.Schema({
    username: String,
    password: String
});

const User = mongoose.model("User", userSchema);

/* ================= PORTFOLIO SCHEMA ================= */

const portfolioSchema = new mongoose.Schema({
    username: String,   // 🔥 important
    stock: String,
    qty: Number,
    buy: Number
});

const Portfolio = mongoose.model("Portfolio", portfolioSchema);

/* ================= SIGNUP ================= */

app.post("/signup", async (req, res) => {

    const { username, password } = req.body;

    let existing = await User.findOne({ username });

    if (existing) {
        return res.json({ success: false, message: "User already exists" });
    }

    let hashed = await bcrypt.hash(password, 10);

    await User.create({
        username,
        password: hashed
    });

    res.json({ success: true });
});

/* ================= LOGIN ================= */

app.post("/login", async (req, res) => {

    const { username, password } = req.body;

    let user = await User.findOne({ username });

    if (!user) {
        return res.json({ success: false });
    }

    let match = await bcrypt.compare(password, user.password);

    if (match) {
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

/* ================= BUY ================= */

app.post("/buy", async (req, res) => {

    const { username, stock, price } = req.body;

    let item = await Portfolio.findOne({ username, stock });

    if (!item) {
        item = new Portfolio({ username, stock, qty: 1, buy: price });
    } else {
        item.qty++;
    }

    await item.save();

    res.json({ success: true });
});
/* ================= GET PORTFOLIO ================= */

app.get("/portfolio/:username", async (req, res) => {

    let data = await Portfolio.find({ username: req.params.username });

    res.json(data);
});

/* ================= SELL ================= */

app.post("/sell", async (req, res) => {

    const { username, stock } = req.body;

    let item = await Portfolio.findOne({ username, stock });

    if (item) {
        item.qty--;

        if (item.qty <= 0) {
            await Portfolio.deleteOne({ username, stock });
        } else {
            await item.save();
        }
    }

    res.json({ success: true });
});

/* ================= SERVER ================= */

app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});
app.get("/", (req, res) => {
  res.send("Backend is running successfully 🚀");
});
