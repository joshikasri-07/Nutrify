const mongoose = require('mongoose')
let trackSchema = mongoose.Schema({
    userId:
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required : [true,"UserId is mandatory"]
    },
    foodId:
    {
        type:mongoose.Schema.Types.ObjectId,
        ref:"foods",
        required:[true,"Food is mandatory"]
    },
    date:{
        type:String,
        required:[true,"Date is mandatory"],
        default:new Date().toLocaleDateString()
    },
    quantity:
    {
        type:String,
        required : [true,"Quantity is mandatory"]

    }
},{timestamps:true})

let trackModel = mongoose.model("tracks",trackSchema);



module.exports = trackModel;