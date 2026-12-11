import mongoose from "mongoose";

const {ObjectId} = mongoose.Schema.Types;

const carSchema = new mongoose.Schema({
    owner:{type:ObjectId,ref:"Vendor",required:true},
    brand:{type:String,required:true,trim:true},
    model:{type:String,required:true,trim:true},
    image:{type:String,required:true},
    year:{type:Number,required:true,min:2000,max:new Date().getFullYear() + 1},
    category:{type:String,required:true,enum:["SUV", "SEDAN", "HATCHBACK", "LUXURY", "SPORTS", "CONVERTIBLE", "ELECTRIC", "VAN"]},
    seating_capacity:{type:Number,required:true,min:2,max:10},
    fuel_type:{type:String,required:true,enum:["Petrol","Diesel","Electric","Hybrid","CNG"]},
    transmission:{type:String,required:true,enum:["Manual", "Automatic", "Semi-Automatic"]},
    pricePerDay:{type:Number,required:true,min:1},
    location:{type:String,required:true,trim:true},
    addressLine1:{type:String,required:true,trim:true},
    addressLine2:{type:String,default:"",trim:true},
    pincode:{type:String,required:true,trim:true},
    description:{type:String,required:true,trim:true},
    features:[{type:String}],
    mileage:{type:String,default:""},
    color:{type:String,default:""},
    rating:{type:Number,default:0},
    totalReviews:{type:Number,default:0},
    isAvailable:{type:Boolean,default:true},
    isFeatured:{type:Boolean,default:false},
    isBlocked: { type: Boolean, default: false },
    blockedAt: { type: Date, default: null },
    blockReason: { type: String, default: "" }
},{timestamps:true});

const Car = mongoose.models.Car || mongoose.model("Car",carSchema);
export default Car;