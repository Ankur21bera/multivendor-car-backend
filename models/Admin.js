import mongoose from "mongoose";

const adminSchema = new mongoose.Schema({
    email:{type:String,required:true,unique:true,lowercase:true,trim:true},
    password:{type:String,required:true,select:false},
    resetOtp:{type:String,default:null,select:false},
    resetOtpExpires:{type:Date,default:null,select:false},
    resetOtpVerified:{type:Boolean,default:false,select:false}
},{timestamps:true});

const Admin = mongoose.model("Admin",adminSchema);

export default Admin;