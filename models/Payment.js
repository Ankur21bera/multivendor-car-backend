import mongoose from "mongoose";
const { ObjectId } = mongoose.Schema.Types;
const paymentSchema = new mongoose.Schema({
    booking: {
        type: ObjectId,
        ref: "Booking",
        required: true
    },
    user: {
        type: ObjectId,
        ref: "User",
        required: true
    },
    owner: {
        type: ObjectId,
        ref: "Vendor",
        required: true
    },
    paymentMethod: {
        type: String,
        enum: ["COD", "Razorpay", "Stripe"],
        required: true
    },
    paymentType: {
        type: String,
        enum: ["booking", "security_deposit", "refund"],
        default: "booking"
    },
    amount: {
        type: Number,
        required: true,
        min: 0
    },
    currency: {
        type: String,
        default: "INR"
    },
    status: {
        type: String,
        enum: [
            "pending",
            "created",
            "paid",
            "failed",
            "cancelled",
            "refunded"
        ],
        default: "pending"
    },
    transactionId: {
        type: String,
        default: ""
    },
    razorpayOrderId: {
        type: String,
        default: ""
    },
    razorpayPaymentId: {
        type: String,
        default: ""
    },
    stripeSessionId: {
        type: String,
        default: ""
    },
    stripePaymentIntentId: {
        type: String,
        default: ""
    },
    failureReason: {
        type: String,
        default: ""
    },
    paidAt: {
        type: Date,
        default: null
    },
    refundedAt: {
        type: Date,
        default: null
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    }
}, { timestamps: true });
paymentSchema.index({ booking: 1, createdAt: -1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ owner: 1, createdAt: -1 });
paymentSchema.index(
    { razorpayPaymentId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            razorpayPaymentId: { $type: "string", $gt: "" }
        }
    }
);
paymentSchema.index(
    { stripeSessionId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            stripeSessionId: { $type: "string", $gt: "" }
        }
    }
);
const Payment = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
export default Payment;
