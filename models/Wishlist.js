import mongoose from 'mongoose';

const {ObjectId} = mongoose.Schema.Types;

const wishlistSchema = new mongoose.Schema({
    user:{type:ObjectId,ref:"User",required:true},
    car:{type:ObjectId,ref:"Car",required:true}
},{timestamps:true});

wishlistSchema.index({user:1,car:1},{unique:true});

const Wishlist = mongoose.models.Wishlist || mongoose.model("Wishlist",wishlistSchema);
export default Wishlist;