import mongoose from "mongoose";

const {ObjectId} = mongoose.Schema.Types;

const bookingSchema = new mongoose.Schema({
    car:{type:ObjectId,ref:"Car",required:true},
    user:{type:ObjectId,ref:"User",required:true},
    owner:{type:ObjectId,ref:"Vendor",required:true},
    pickupDate:{type:Date,required:true},
    returnDate:{type:Date,required:true},
    totalDays:{type:Number,required:true,min:1},
    pricePerDay:{type:Number,required:true,min:1},
    securityDeposit:{type:Number,default:0,min:0},
    totalPrice:{type:Number,required:true,min:1},
    status:{type:String,enum:["pending","confirmed","cancelled","completed"],default:"pending"},
    paymentMethod:{type:String,enum:["COD","Stripe","Razorpay"],default:"COD"},
    paymentStatus:{type:String,enum:["pending","paid","failed","refunded"],default:"pending"},
    transactionId:{type:String,default:""},
    razorpay_order_id:{type:String,default:""},
    razorpay_payment_id:{type:String,default:""},
    stripe_session_id:{type:String,default:""},
    pickupLocation:{type:String,required:true,trim:true},
    mobileNumber:{type:String,required:true,trim:true},
    specialRequest:{type:String,default:"",trim:true},
    cancelledBy:{type:String,enum:["user","owner","admin",""],default:""},
    cancellationReason:{type:String,default:""},
    cancelledAt:{type:Date,default:null},
    completedAt:{type:Date,default:null},
    isReviewed:{type:Boolean,default:false}
},{timestamps:true});

bookingSchema.pre("save",function () {
    if(this.returnDate <= this.pickupDate){
        throw new Error("Return Date Must Be Greater Than Pickup Date")
    }
})

const Booking = mongoose.models.Booking || mongoose.model("Booking",bookingSchema);
export default Booking;