import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,unique:true,lowercase:true,trim:true},
    password:{type:String,required:true,select:false},
    gender:{type:String,enum:["Male","Female","Other"],required:true},
    mobile:{type:String,required:true,match:[/^[6-9]\d{9}$/, "Invalid mobile number"]},
    address:{street:{type:String,required:true},city:{type:String,required:true},district:{type:String,required:true},state:{type:String,required:true},pincode:{type:String,required:true}},
    image:{type:String,required:true},
    imagePublicId:{type:String},
    resetOtp:{type:String,default:null,select:false},
    resetOtpExpires:{type:Date,default:null,select:false},
    resetOtpVerified:{type:Boolean,default:false,select:false},
    role:{type:String,default:"User"},
    isBlocked: {type: Boolean,default: false},
    blockedAt: {type: Date,default: null},
    blockReason:{type: String,default: ""},
},{timestamps:true});

const User = mongoose.model("User",userSchema);
export default User;

