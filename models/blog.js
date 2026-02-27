const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  user:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
  },
  text:String,
  createdAt:{
    type:Date,
    default:Date.now
  }
});

const blogSchema = new mongoose.Schema({
  title:String,
  content:String,
  coverImageURL:{
    type:String,
    default:""
  },
  createdBy:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
  },
  views:{
    type:Number,
    default:0
  },
  likes:[{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User"
  }],
  comments:[commentSchema]

},{timestamps:true});

module.exports = mongoose.model("Blog",blogSchema);
