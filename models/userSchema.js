const mongoose = require('mongoose');

let userSchema = mongoose.Schema({
   Name :{
    type : String,
    required : [true, "Name is required"],
    minlength : [3, "Name must be at least 3 characters long"],
   },
   Age:
   {
    type : Number,
    required : [true, "Age is required"],
   },
   email:{
    type:String,
    unique:[true,"Email already registered"],
    required : [true, "Email is required"],
   },
   password:
   {
    type:String,
    required : [true, "Password is required"],
    minlength : [6, "Password must be at least 6 characters long"]
   },
   height:{
    type:Number,
    required : [true, "Height is required"]
   },
   weight:{
    type:Number,
    required : [true, "Weight field is mandatory"]
   },
   role:
   {
    type:String,
    required:[true,"Role field is mandatory"],
    enum:["user","admin"]
   }

},{timestamps:true})

let userModel = mongoose.model("user",userSchema);
module.exports = userModel;