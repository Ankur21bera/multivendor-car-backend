import mongoose from "mongoose";

const {ObjectId} = mongoose.Schema.Types;

const reviewSchema = new mongoose.Schema({
    booking:{type:ObjectId,ref:"Booking",required:true,unique:true},
    user:{type:ObjectId,ref:"User",required:true},
    car:{type:ObjectId,ref:"Car",required:true},
    owner:{type:ObjectId,ref:"Vendor",required:true},
    rating:{type:Number,required:true,min:1,max:5},
    comment:{type:String,trim:true,maxlength:1000,default:""}
},{timestamps:true});

reviewSchema.index({car:1,createdAt:-1});

const Review = mongoose.model.Review || mongoose.model("Review",reviewSchema);

export default Review;