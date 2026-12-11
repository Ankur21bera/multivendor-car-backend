
import "dotenv/config";
import Razorpay from "razorpay";

const keyId = process.env.RAZORPAY_KEY_ID;

const keySecret =
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.Razorpay_KEY_SECRET;

if (!keyId || !keySecret) {
    console.error("Razorpay keys are missing");
}

const razorpay = keyId && keySecret
    ? new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
    })
    : null;

export { keySecret as razorpayKeySecret };
export default razorpay;
