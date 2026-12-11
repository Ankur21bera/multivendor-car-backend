import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,trim:true,unique:true,lowercase:true},
    password:{type:String,required:true,select:false},
    gender:{type:String,enum:["Male","Female","Other"],required:true},
    mobile:{type:String,required:true,match:[/^[6-9]\d{9}$/,"Invalid Mobile Number"]},
    address:{
        street:{type:String,required:true,trim:true},
        city:{type:String,required:true,trim:true},
        district:{type:String,required:true,trim:true},
        state:{type:String,required:true,trim:true},
        pincode:{type:String,required:true,trim:true}
    },
    businessName:{type:String,required:true,trim:true},
    businessEmail:{type:String,required:true,lowercase:true,trim:true},
    businessMobile:{type:String,required:true,match:[/^[6-9]\d{9}$/, "Invalid business mobile number"]},
    businessAddress:{
        street:{type:String,required:true,trim:true},
        city:{type:String,required:true,trim:true},
        district:{type:String,required:true,trim:true},
        state:{type:String,required:true,trim:true},
        pincode:{type:String,required:true,trim:true}
    },
    businessDescription:{type:String,required:true,trim:true},
    businessLogo:{type:String,required:true},
    businessLogoPublicId:{type:String,default:null},
    verificationStatus:{type:String,enum:["Pending","Approved","Rejected"],default:"Pending"},
    isBlocked:{type:Boolean,default:false},
    resetOtp:{type:String,default:null,select:false},
    resetOtpExpires:{type:Date,default:null,select:false},
    resetOtpVerified:{type:Boolean,default:false,select:false},
    role:{type:String,default:"Vendor"}
},{timestamps:true});

const Vendor = mongoose.model("Vendor",vendorSchema);
export default Vendor;
