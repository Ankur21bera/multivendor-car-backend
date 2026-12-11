
import "dotenv/config";
import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_KEY_SECRET;

if (!stripeSecretKey) {
    console.warn("Stripe secret key is missing in .env");
}

const stripe = stripeSecretKey
    ? new Stripe(stripeSecretKey)
    : null;

export default stripe;
