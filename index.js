const path = require("path");
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");

const userRouter = require("./routes/user");
const blogRouter = require("./routes/blog");
const Blog = require("./models/blog");

const app = express();
const port = 3000;

mongoose.connect("mongodb://127.0.0.1:27017/youtube_blog")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
  secret: "blog_secret",
  resave: false,
  saveUninitialized: false
}));

app.use((req,res,next)=>{
  res.locals.user = req.session.user || null;
  next();
});

app.get("/", async (req,res)=>{
  const blogs = await Blog.find({})
    .populate("createdBy","_id fullName")
    .sort({ createdAt:-1 })
    .lean();

  res.render("home",{ blogs });
});

app.use("/user",userRouter);
app.use("/blog",blogRouter);

app.listen(port,()=>{
  console.log(`Server running at http://localhost:${port}`);
});
