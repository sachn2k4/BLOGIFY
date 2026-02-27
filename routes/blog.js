const {Router} = require("express");
const Blog = require("../models/blog");
const multer = require("multer");
const path = require("path");

const router = Router();

const storage = multer.diskStorage({
  destination:(req,file,cb)=>{
    cb(null,"public/uploads/");
  },
  filename:(req,file,cb)=>{
    cb(null,Date.now()+path.extname(file.originalname));
  }
});

const upload = multer({storage});

/* ADD BLOG */
router.get("/add",(req,res)=>{
  if(!req.session.user) return res.redirect("/user/signin");
  res.render("addBlog");
});

router.post("/add",upload.single("coverImage"),async(req,res)=>{
  if(!req.session.user) return res.redirect("/user/signin");

  await Blog.create({
    title:req.body.title,
    content:req.body.content,
    coverImageURL:req.file ? req.file.filename : "",
    createdBy:req.session.user._id
  });

  res.redirect("/");
});

/* DELETE */
router.post("/delete/:id",async(req,res)=>{
  if(!req.session.user) return res.redirect("/user/signin");

  const blog = await Blog.findById(req.params.id);
  if(!blog) return res.redirect("/");

  if(blog.createdBy.toString() !== req.session.user._id.toString()){
    return res.redirect("/");
  }

  await blog.deleteOne();
  res.redirect("/");
});

/* VIEW SINGLE */
router.get("/:id",async(req,res)=>{
  const blog = await Blog.findByIdAndUpdate(
    req.params.id,
    {$inc:{views:1}},
    {new:true}
  )
  .populate("createdBy","fullName")
  .populate("comments.user","fullName")
  .lean();

  if(!blog) return res.redirect("/");

  res.render("viewBlog",{blog});
});

/* LIKE AJAX */
router.post("/like/:id",async(req,res)=>{
  if(!req.session.user){
    return res.json({success:false});
  }

  const blog = await Blog.findById(req.params.id);
  const userId = req.session.user._id;

  const alreadyLiked = blog.likes.some(
    id => id.toString() === userId.toString()
  );

  if(alreadyLiked){
    blog.likes = blog.likes.filter(
      id => id.toString() !== userId.toString()
    );
  }else{
    blog.likes.push(userId);
  }

  await blog.save();

  res.json({
    success:true,
    liked:!alreadyLiked,
    count:blog.likes.length
  });
});

/* COMMENT AJAX */
router.post("/comment/:id",async(req,res)=>{
  if(!req.session.user){
    return res.json({success:false});
  }

  const blog = await Blog.findById(req.params.id);

  blog.comments.push({
    user:req.session.user._id,
    text:req.body.text
  });

  await blog.save();

  res.json({success:true});
});

module.exports = router;
