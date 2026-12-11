import mongoose from "mongoose";

const {ObjectId} = mongoose.Schema.Types;

const carAvailabilitySchema = new mongoose.Schema({
    carId:{type:ObjectId,ref:"Car",required:true},
    vendorId:{type:ObjectId,ref:"Vendor",required:true},
    type:{type:String,enum:["Blocked","Maintenance"],required:true},
    startDate:{type:Date,required:true},
    endDate:{type:Date,required:true},
    reason:{type:String,default:"",trim:true}
},{timestamps:true});

carAvailabilitySchema.index({carId:1,startDate:1,endDate:1});

const carAvailability = mongoose.models.CarAvailability || mongoose.model("CarAvailability",carAvailabilitySchema);

export default carAvailability;