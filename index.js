const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
require("dotenv").config();

const userRouter = require("./routes/user");
const blogRouter = require("./routes/blog");
const Blog = require("./models/blog");

const app = express();
const port = process.env.PORT || 3000;

/* ==========================
   Middlewares
========================== */

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "blogify_secret",
    resave: false,
    saveUninitialized: false,
  })
);

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

/* ==========================
   View Engine
========================== */

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* ==========================
   Routes
========================== */

app.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find({})
      .populate("createdBy", "_id fullName")
      .sort({ createdAt: -1 })
      .lean();

    res.render("home", { blogs });
  } catch (err) {
    console.error(err);
    res.send("Server Error");
  }
});

app.use("/user", userRouter);
app.use("/blog", blogRouter);

/* ==========================
   MongoDB + Server Start
========================== */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");

    app.listen(port, () => {
      console.log(`🚀 Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
  });