import mongoose from "mongoose";

const {ObjectId} = mongoose.Schema.Types;

const notificationSchema = new mongoose.Schema({
    recipient:{type:ObjectId,required:true,refPath:"recipientModel"},
    recipientModel:{type:String,required:true,enum:["User","Vendor","Admin"]},
    type: {
    type: String,
    required: true,
    enum: [
        "booking_request",
        "booking_confirmed",
        "booking_rejected",
        "booking_cancelled",
        "booking_rescheduled",
        "booking_completed",
        "payment_success",
        "payment_failed",
        "general"
    ]
},
    title:{type:String,required:true,trim:true},
    message:{type:String,required:true,trim:true},
    link:{type:String,default:""},
    metadata:{type:mongoose.Schema.Types.Mixed,default: {}},
    isRead:{type:Boolean,default:false},
    readAt:{type:Date,default: null}
},{timestamps:true});

notificationSchema.index({recipient: 1,recipientModel: 1,createdAt: -1});
notificationSchema.index({recipient:1,recipientModel: 1,isRead: 1});

const Notification = mongoose.models.Notification || mongoose.model("Notification",notificationSchema);
export default Notification;
