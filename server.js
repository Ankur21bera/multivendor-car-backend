import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import ConnectDb from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import userRouter from './routes/userRoute.js';
import vendorRouter from './routes/vendorRoute.js';
import adminRouter from './routes/adminRoute.js';
import { stripeWebhook } from './controllers/userController.js';

const app = express();
const port = process.env.PORT || 4000;
app.post("/api/payment/stripe-webhook",express.raw({ type: "application/json" }),stripeWebhook);
app.use(express.json());
app.use(cors());
ConnectDb();
connectCloudinary();

app.use("/api/user", userRouter);
app.use("/api/vendor", vendorRouter);
app.use("/api/admin", adminRouter);

app.get("/",(req,res)=>{res.send("Api Is Working")});
app.listen(port,()=>console.log("Server Started On Port",port));