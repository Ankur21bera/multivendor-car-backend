import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Admin from "../models/Admin.js";
import { sendOtpEmail } from "../config/nodemailer.js";
import Vendor from "../models/Vendor.js";
import mongoose from "mongoose";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import Review from "../models/Review.js";

const hashOtp = (otp) => {
    return crypto.createHash("sha256").update(otp).digest("hex");
}

export const generateAdmin = async(req,res) => {
    try {
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;
        if(!email || !password){
            return res.status(500).json({success:false,message:"Please Fill Email And Password"})
        }
        const existingAdmin = await Admin.findOne({email});
        if(existingAdmin){
            return res.status(409).json({success:false,message:"Email Is Already Exist"})
        }
        const hashedPassword = await bcrypt.hash(password,10);
        const admin = await Admin.create({email,password:hashedPassword})
        return res.status(201).json({success:true,message:"Admin Created Successfully",admin:{
            id:admin._id,
            email:admin.email
        }})
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const adminLogin = async(req,res) => {
    try {
        const {email,password} = req.body;
        if(!email || !password){
            return res.status(400).json({success:false,message:"Please Fill Email And Password"})
        }
        const admin = await Admin.findOne({email:email.toLowerCase().trim()}).select("+password");
        if(!admin){
            return res.status(404).json({success:false,message:"Admin Not Found"})
        }
        const isPasswordMatch = await bcrypt.compare(password,admin.password);
        if(!isPasswordMatch){
            return res.status(401).json({success:false,message:"Invalid Email And Password"})
        }
        const token = jwt.sign({id:admin._id,role:"admin"},process.env.JWT_SECRET,{expiresIn:"7d"});
        return res.status(200).json({success:true,message:"Login Successfull",token,admin:{
            id:admin._id,
            email:admin.email
        }})
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const forgotAdminPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please Enter Email Address"
            });
        }
        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin Not Found"
            });
        }
        const otp = crypto.randomInt(100000, 1000000).toString();
        admin.resetOtp = hashOtp(otp);
        admin.resetOtpExpires = new Date(Date.now() + 60 * 1000);
        admin.resetOtpVerified = false;
        await admin.save();
        await sendOtpEmail(admin.email, otp);
        return res.status(200).json({
            success: true,
            message: "OTP Sent Successfully"
        });
    } catch (error) {
        console.log("Forgot Admin Password Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const verifyAdminOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Please Enter Email And OTP"
            });
        }
        const admin = await Admin.findOne({email: email.toLowerCase().trim()}).select("+resetOtp +resetOtpExpires +resetOtpVerified");
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin Not Found"
            });
        }
        if (!admin.resetOtp) {
            return res.status(400).json({
                success: false,
                message: "Please Request OTP First"
            });
        }
        if (
            !admin.resetOtpExpires ||
            admin.resetOtpExpires.getTime() < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: "OTP Expired. Please Resend OTP"
            });
        }
        if (admin.resetOtp !== hashOtp(otp.toString())) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }
        admin.resetOtpVerified = true;
        await admin.save();
        return res.status(200).json({
            success: true,
            message: "Admin OTP Verified Successfully"
        });
    } catch (error) {
        console.log("Verify Admin OTP Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const resendAdminOtp = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please Enter Email Address"
            });
        }
        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin Not Found"
            });
        }
        const otp = crypto.randomInt(100000, 1000000).toString();
        admin.resetOtp = hashOtp(otp);
        admin.resetOtpExpires = new Date(Date.now() + 60 * 1000);
        admin.resetOtpVerified = false;
        await admin.save();
        await sendOtpEmail(admin.email, otp);
        return res.status(200).json({
            success: true,
            message: "New OTP Sent Successfully"
        });
    } catch (error) {
        console.log("Resend Admin OTP Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const resetAdminPassword = async (req, res) => {
    try {
        const { email, newPassword, confirmPassword } = req.body;
        if (!email || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please Provide All Details"
            });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords Do Not Match"
            });
        }
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password Must Be At Least 8 Characters"
            });
        }
        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        }).select("+resetOtp +resetOtpExpires +resetOtpVerified");
        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin Not Found"
            });
        }
        if (!admin.resetOtpVerified) {
            return res.status(400).json({
                success: false,
                message: "Please Verify OTP First"
            });
        }
        if (
            !admin.resetOtpExpires ||
            admin.resetOtpExpires.getTime() < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: "OTP Expired. Please Request New OTP"
            });
        }
        admin.password = await bcrypt.hash(newPassword, 10);
        admin.resetOtp = null;
        admin.resetOtpExpires = null;
        admin.resetOtpVerified = false;
        await admin.save();
        return res.status(200).json({
            success: true,
            message: "Admin Password Reset Successfully"
        });
    } catch (error) {
        console.log("Reset Admin Password Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const viewAllVendors = async(req,res) => {
    try {
        const {status} = req.query;
        const filter = {};
        if(status){
            const allowedStatuses = ["Pending","Approved","Rejected"];
            if(!allowedStatuses.includes(status)){
                return res.status(400).json({success:false,message:"Invalid Vendor Status"})
            }
            filter.verificationStatus = status;
        }
        const vendors = await Vendor.find(filter).select("-password -resetOtp -resetOtpExpires -resetOtpVerified").sort({createdAt:-1});
        return res.status(200).json({success:true,totalVendors:vendors.length,message:"Vendor Fetched Successfully",vendors});
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const viewVendorDetails = async(req,res) => {
    try {
        const {vendorId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(vendorId)){
            return res.status(400).json({success:false,message:"Invalid Vendor Id"})
        }
        const vendor = await Vendor.findById(vendorId).select("-password -resetOtp -resetOtpExpires -resetOtpVerified");
        if(!vendor){
            return res.status(404).json({success:false,message:"Vendor Not Found"})
        }
        return res.status(200).json({success:false,message:"Vendor Details Fetched Successfully",vendor});
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const approveVendor = async(req,res) => {
    try {
        const {vendorId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(vendorId)){
            return res.status(400).json({success:false,message:"Invalid Vendor Id"})
        }
        const vendor = await Vendor.findById(vendorId);
        if(!vendor){
            return res.status(404).json({success:false,message:"Vendor Not Found"})
        }
        vendor.verificationStatus = "Approved";
        await vendor.save();
        return res.status(200).json({success:true,message:"Vendor Approved Successfully",vendor:{
            id: vendor._id,
            name: vendor.name,
            email: vendor.email,
            verificationStatus: vendor.verificationStatus,
            isBlocked: vendor.isBlocked
        }})
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const rejectVendor = async(req,res) => {
    try {
        const {vendorId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(vendorId)){
            return res.status(200).json({success:false,message:"Invalid Vendor Id"})
        }
        const vendor = await Vendor.findById(vendorId);
        if(!vendor){
            return res.status(404).json({success:false,message:"Vendor Not Found"})
        }
        vendor.verificationStatus = "Rejected";
        await vendor.save();
        return res.status(200).json({success:true,message:"Vendor Reject Successfully",vendor:{
             id: vendor._id,
             name: vendor.name,
             email: vendor.email,
             verificationStatus: vendor.verificationStatus
        }})
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const blockVendor = async(req,res) => {
    try {
        const {vendorId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(vendorId)){
            return res.status(400).json({success:false,message:"Invalid Vendor Id"})
        }
        const vendor = await Vendor.findById(vendorId);
        if(!vendor){
            return res.status(400).json({success:false,message:"Vendor Not Found"})
        }
        if(vendor.isBlocked){
            return res.status(400).json({success:false,message:"Vendor Is Already Blocked"})
        }
        vendor.isBlocked = true;
        await vendor.save();
        return res.status(200).json({success:true,message:"Vendor Blocked Successfully",vendor:{
             id: vendor._id,
             name: vendor.name,
             email: vendor.email,
             verificationStatus: vendor.verificationStatus
        }})
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const unblockVendor = async (req, res) => {
    try {
        const { vendorId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(vendorId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Vendor ID"
            });
        }
        const vendor = await Vendor.findById(vendorId);
        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor Not Found"
            });
        }
        if (!vendor.isBlocked) {
            return res.status(400).json({
                success: false,
                message: "Vendor Is Not Blocked"
            });
        }
        vendor.isBlocked = false;
        await vendor.save();
        return res.status(200).json({
            success: true,
            message: "Vendor Unblocked Successfully",
            vendor: {
                id: vendor._id,
                name: vendor.name,
                email: vendor.email,
                isBlocked: vendor.isBlocked
            }
        });
    } catch (error) {
        console.log("Unblock Vendor Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const viewAllUsers = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;
        const { search, status } = req.query;

        const filter = {};

        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { name: searchRegex },
                { email: searchRegex },
                { mobile: searchRegex },
                { "address.city": searchRegex },
                { "address.district": searchRegex }
            ];
        }

        if (status === "blocked") {
            filter.isBlocked = true;
        } else if (status === "active") {
            filter.isBlocked = false;
        } else if (status) {
            return res.status(400).json({
                success: false,
                message: "Invalid User Status"
            });
        }

        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .select("-password -resetOtp -resetOtpExpires -resetOtpVerified")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            User.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: "Users Fetched Successfully",
            totalUsers,
            currentPage: page,
            totalPages: Math.ceil(totalUsers / limit),
            users
        });

    } catch (error) {
        console.log("View All Users Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const viewUserDetails = async(req,res) => {
    try {
        const {userId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(userId)){
            return res.status(400).json({success:false,message:"Invalid User Id"})
        }
        const user = await User.findById(userId).select("-password -resetOtp -resetOtpExpires -resetOtpVerified");
        if(!user){
            return res.status(404).json({success:false,message:"User Not Found"})
        }
        const totalBookings = await Booking.countDocuments({user:userId});
        return res.status(200).json({success:true,message:"User Details Fetched Successfully",user,totalBookings});
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const blockUser = async(req,res) => {
    try {
        const {userId} = req.params;
        const {reason} = req.body;
        if(!mongoose.Types.ObjectId.isValid(userId)){
            return res.status(400).json({success:false,message:"Invalid User Id"})
        }
        const user = await User.findById(userId);
        if(!user){
            return res.status(404).json({success:false,message:"User Not Found"})
        }
        if(user.isBlocked){
            return res.status(400).json({success:false,message:"User Is Already Blocked"})
        }
        if(reason && reason.trim().length > 500){
            return res.status(500).json({success:false,message:"Block Reason Cannot Exceed 500 Characters"})
        }
        user.isBlocked = true;
        user.blockedAt = new Date();
        user.blockReason = reason ? reason.trim() : "";
        await user.save();
        return res.status(200).json({success:true,message:"User Blocked Successfully",user:{
            id: user._id,
            name: user.name,
            email: user.email,
            isBlocked: user.isBlocked,
            blockedAt: user.blockedAt,
            blockReason: user.blockReason
        }})
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const unblockUser = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID"
            });
        }
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }
        if (!user.isBlocked) {
            return res.status(400).json({
                success: false,
                message: "User Is Not Blocked"
            });
        }
        user.isBlocked = false;
        user.blockedAt = null;
        user.blockReason = "";
        await user.save();
        return res.status(200).json({
            success: true,
            message: "User Unblocked Successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                isBlocked: user.isBlocked,
                blockedAt: user.blockedAt,
                blockReason: user.blockReason
            }
        });
    } catch (error) {
        console.log("Unblock User Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};


export const viewUserBookingHistory = async (req, res) => {
    try {
        const { userId } = req.params;

        // Validate User ID
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid User ID"
            });
        }

        // Find User
        const user = await User.findById(userId)
            .select("_id name email");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }

        // Fetch all bookings made by this user
        const bookings = await Booking.find({
            user: user._id
        })
            .populate("car")
            .populate({
                path: "owner",
                select: "-password -resetOtp -resetOtpExpires -resetOtpVerified"
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "User Booking History Fetched Successfully",
            user,
            totalBookings: bookings.length,
            bookings
        });

    } catch (error) {
        console.log("User Booking History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};



 // ================= ADMIN CAR MANAGEMENT =================

// 1. View All Cars + Search + Filters + Pagination

export const viewAllCars = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const {
            search,
            category,
            fuel_type,
            transmission,
            availability,
            status
        } = req.query;
        const filter = {};
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { brand: searchRegex },
                { model: searchRegex },
                { location: searchRegex },
                { color: searchRegex }
            ];
        }
        const allowedCategories = [
            "SUV", "SEDAN", "HATCHBACK", "LUXURY",
            "SPORTS", "CONVERTIBLE", "ELECTRIC", "VAN"
        ];

        if (category) {
            if (!allowedCategories.includes(category)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Car Category"
                });
            }

            filter.category = category;
        }
        const allowedFuelTypes = [
            "Petrol", "Diesel", "Electric", "Hybrid", "CNG"
        ];

        if (fuel_type) {
            if (!allowedFuelTypes.includes(fuel_type)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Fuel Type"
                });
            }

            filter.fuel_type = fuel_type;
        }
        const allowedTransmissions = [
            "Manual", "Automatic", "Semi-Automatic"
        ];

        if (transmission) {
            if (!allowedTransmissions.includes(transmission)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Transmission"
                });
            }

            filter.transmission = transmission;
        }
        if (availability === "available") {
            filter.isAvailable = true;
        } else if (availability === "unavailable") {
            filter.isAvailable = false;
        } else if (availability) {
            return res.status(400).json({
                success: false,
                message: "Invalid Availability Filter"
            });
        }
        if (status === "blocked") {
            filter.isBlocked = true;
        } else if (status === "active") {
            filter.isBlocked = false;
        } else if (status) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car Status"
            });
        }

        const [cars, totalCars] = await Promise.all([
            Car.find(filter)
                .populate(
                    "owner",
                    "-password -resetOtp -resetOtpExpires -resetOtpVerified"
                )
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Car.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: "Cars Fetched Successfully",
            totalCars,
            currentPage: page,
            totalPages: Math.ceil(totalCars / limit),
            cars
        });

    } catch (error) {
        console.log("Admin View All Cars Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const viewAdminCarDetails = async (req, res) => {
    try {
        const { carId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car ID"
            });
        }

        const car = await Car.findById(carId).populate(
            "owner",
            "-password -resetOtp -resetOtpExpires -resetOtpVerified"
        );

        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Car Details Fetched Successfully",
            car
        });

    } catch (error) {
        console.log("Admin Car Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const blockCar = async (req, res) => {
    try {
        const { carId } = req.params;
        const { reason } = req.body;
        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car ID"
            });
        }
        if (
            reason !== undefined &&
            (typeof reason !== "string" || reason.trim().length > 500)
        ) {
            return res.status(400).json({
                success: false,
                message: "Block Reason Must Be Text And Cannot Exceed 500 Characters"
            });
        }
        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found"
            });
        }
        if (car.isBlocked) {
            return res.status(400).json({
                success: false,
                message: "Car Is Already Blocked"
            });
        }
        car.isBlocked = true;
        car.blockedAt = new Date();
        car.blockReason = reason ? reason.trim() : "";
        await car.save();
        return res.status(200).json({
            success: true,
            message: "Car Blocked Successfully",
            car: {
                id: car._id,
                brand: car.brand,
                model: car.model,
                isBlocked: car.isBlocked,
                blockedAt: car.blockedAt,
                blockReason: car.blockReason
            }
        });
    } catch (error) {
        console.log("Admin Block Car Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const unblockCar = async (req, res) => {
    try {
        const { carId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car ID"
            });
        }
        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found"
            });
        }
        if (!car.isBlocked) {
            return res.status(400).json({
                success: false,
                message: "Car Is Not Blocked"
            });
        }
        car.isBlocked = false;
        car.blockedAt = null;
        car.blockReason = "";
        await car.save();
        return res.status(200).json({
            success: true,
            message: "Car Unblocked Successfully",
            car: {
                id: car._id,
                brand: car.brand,
                model: car.model,
                isBlocked: car.isBlocked,
                blockedAt: car.blockedAt,
                blockReason: car.blockReason
            }
        });
    } catch (error) {
        console.log("Admin Unblock Car Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const viewAllBookings = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const {
            search,
            status,
            paymentStatus,
            paymentMethod
        } = req.query;

        const filter = {};

        const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled",
            "completed"
        ];

        const allowedPaymentStatuses = [
            "pending",
            "paid",
            "failed",
            "refunded"
        ];

        const allowedPaymentMethods = [
            "COD",
            "Stripe",
            "Razorpay"
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Booking Status"
                });
            }
            filter.status = status;
        }

        if (paymentStatus) {
            if (!allowedPaymentStatuses.includes(paymentStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Payment Status"
                });
            }
            filter.paymentStatus = paymentStatus;
        }

        if (paymentMethod) {
            if (!allowedPaymentMethods.includes(paymentMethod)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Payment Method"
                });
            }
            filter.paymentMethod = paymentMethod;
        }

        if (search && search.trim()) {
            const searchTerm = search.trim();

            const searchRegex = new RegExp(
                searchTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            const searchConditions = [
                { transactionId: searchRegex },
                { razorpay_order_id: searchRegex },
                { razorpay_payment_id: searchRegex },
                { stripe_session_id: searchRegex }
            ];

            if (mongoose.Types.ObjectId.isValid(searchTerm)) {
                searchConditions.push(
                    { _id: searchTerm },
                    { user: searchTerm },
                    { car: searchTerm },
                    { owner: searchTerm }
                );
            }

            const [matchingUsers, matchingCars] = await Promise.all([
                User.find({
                    $or: [
                        { name: searchRegex },
                        { email: searchRegex },
                        { mobile: searchRegex }
                    ]
                }).select("_id"),

                Car.find({
                    $or: [
                        { brand: searchRegex },
                        { model: searchRegex }
                    ]
                }).select("_id")
            ]);
            if (matchingUsers.length) {
                searchConditions.push({
                    user: { $in: matchingUsers.map(user => user._id) }
                });
            }
            if (matchingCars.length) {
                searchConditions.push({
                    car: { $in: matchingCars.map(car => car._id) }
                });
            }
            filter.$or = searchConditions;
        }
        const [bookings, totalBookings] = await Promise.all([
            Booking.find(filter)
                .populate("user", "name email mobile")
                .populate("car", "brand model image year")
                .populate("owner", "name email mobile businessName")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Booking.countDocuments(filter)
        ]);
        return res.status(200).json({
            success: true,
            message: "All Bookings Fetched Successfully",
            totalBookings,
            currentPage: page,
            totalPages: Math.ceil(totalBookings / limit),
            bookings
        });
    } catch (error) {
        console.log("Admin View All Bookings Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const viewVendorBookingDetails = async(req,res) => {
    try {
        const {bookingId} = req.params;
        if(!mongoose.Types.ObjectId.isValid(bookingId)){
            return res.status(400).json({success:false,message:"Invalid Booking Id"})
        }
        const booking = await Booking.findById(bookingId).populate("user","name email mobile address").populate("car").populate("owner","-password -resetOtp -resetOtpExpires -resetOtpVerified");
        if(!booking){
            return res.status(404).json({success:false,message:"Booking Not Found"})
        }
        return res.status(200).json({success:true,message:"Booking Details Fetched Successfully",booking});
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export const viewAdminBookingPayment = async (req, res) => {
    try {
        const { bookingId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Booking ID"
            });
        }
        const booking = await Booking.findById(bookingId).select("user car owner totalDays pricePerDay securityDeposit totalPrice paymentMethod paymentStatus transactionId razorpay_order_id razorpay_payment_id stripe_session_id status createdAt updatedAt")
            .populate("user", "name email mobile")
            .populate("car", "brand model image")
            .populate("owner", "name email mobile");
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking Not Found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Booking Payment Details Fetched Successfully",
            payment: {
                bookingId: booking._id,
                bookingStatus: booking.status,
                user: booking.user,
                car: booking.car,
                vendor: booking.owner,
                totalDays: booking.totalDays,
                pricePerDay: booking.pricePerDay,
                securityDeposit: booking.securityDeposit,
                totalPrice: booking.totalPrice,
                paymentMethod: booking.paymentMethod,
                paymentStatus: booking.paymentStatus,
                transactionId: booking.transactionId,
                razorpay_order_id: booking.razorpay_order_id,
                razorpay_payment_id: booking.razorpay_payment_id,
                stripe_session_id: booking.stripe_session_id,
                createdAt: booking.createdAt,
                updatedAt: booking.updatedAt
            }
        });
    } catch (error) {
        console.log("Admin Booking Payment Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const getAdminBookingStats = async (req, res) => {
    try {
        const [totalBookings,bookingStatusStats,paymentStatusStats,paymentMethodStats] = await Promise.all([
            Booking.countDocuments(),

            Booking.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            Booking.aggregate([
                {
                    $group: {
                        _id: "$paymentStatus",
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]),

            Booking.aggregate([
                {
                    $group: {
                        _id: "$paymentMethod",
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ])
        ]);
        return res.status(200).json({
            success: true,
            message: "Booking Statistics Fetched Successfully",
            statistics: {
                totalBookings,
                bookingStatus: bookingStatusStats,
                paymentStatus: paymentStatusStats,
                paymentMethods: paymentMethodStats
            }
        });
    } catch (error) {
        console.log("Admin Booking Statistics Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};


export const getAdminDashboard = async (req, res) => {
    try {
        const [
            totalUsers,
            activeUsers,
            blockedUsers,
            totalVendors,
            pendingVendors,
            approvedVendors,
            rejectedVendors,
            blockedVendors,
            totalCars,
            availableCars,
            unavailableCars,
            blockedCars,
            totalBookings,
            pendingBookings,
            confirmedBookings,
            completedBookings,
            cancelledBookings,
            paidBookings,
            pendingPayments,
            failedPayments,
            refundedPayments,
            revenueResult,
            recentBookings
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isBlocked: false }),
            User.countDocuments({ isBlocked: true }),
            Vendor.countDocuments(),
            Vendor.countDocuments({ verificationStatus: "Pending" }),
            Vendor.countDocuments({ verificationStatus: "Approved" }),
            Vendor.countDocuments({ verificationStatus: "Rejected" }),
            Vendor.countDocuments({ isBlocked: true }),
            Car.countDocuments(),
            Car.countDocuments({
                isAvailable: true,
                isBlocked: false
            }),
            Car.countDocuments({
                isAvailable: false,
                isBlocked: false
            }),
            Car.countDocuments({ isBlocked: true }),
            Booking.countDocuments(),
            Booking.countDocuments({ status: "pending" }),
            Booking.countDocuments({ status: "confirmed" }),
            Booking.countDocuments({ status: "completed" }),
            Booking.countDocuments({ status: "cancelled" }),
            Booking.countDocuments({ paymentStatus: "paid" }),
            Booking.countDocuments({ paymentStatus: "pending" }),
            Booking.countDocuments({ paymentStatus: "failed" }),
            Booking.countDocuments({ paymentStatus: "refunded" }),
            Booking.aggregate([
                {
                    $match: {
                        paymentStatus: "paid"
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalRevenue: {
                            $sum: "$totalPrice"
                        }
                    }
                }
            ]),
            Booking.find()
                .populate("user", "name email")
                .populate("car", "brand model image")
                .populate("owner", "name email")
                .sort({ createdAt: -1 })
                .limit(5)
        ]);

        const totalRevenue = revenueResult.length
            ? revenueResult[0].totalRevenue
            : 0;
        return res.status(200).json({
            success: true,
            message: "Admin Dashboard Data Fetched Successfully",

            dashboard: {
                users: {
                    total: totalUsers,
                    active: activeUsers,
                    blocked: blockedUsers
                },

                vendors: {
                    total: totalVendors,
                    pending: pendingVendors,
                    approved: approvedVendors,
                    rejected: rejectedVendors,
                    blocked: blockedVendors
                },

                cars: {
                    total: totalCars,
                    available: availableCars,
                    unavailable: unavailableCars,
                    blocked: blockedCars
                },

                bookings: {
                    total: totalBookings,
                    pending: pendingBookings,
                    confirmed: confirmedBookings,
                    completed: completedBookings,
                    cancelled: cancelledBookings
                },

                payments: {
                    paid: paidBookings,
                    pending: pendingPayments,
                    failed: failedPayments,
                    refunded: refundedPayments
                },

                revenue: {
                    total: totalRevenue,
                    currency: "INR"
                },

                recentBookings
            }
        });
    } catch (error) {
        console.log("Admin Dashboard Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};


export const viewAllReviews = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const { search, rating, carId, vendorId } = req.query;

        const filter = {};

        if (rating !== undefined) {
            const ratingValue = Number(rating);

            if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
                return res.status(400).json({
                    success: false,
                    message: "Rating Must Be Between 1 And 5"
                });
            }

            filter.rating = ratingValue;
        }

        if (carId) {
            if (!mongoose.Types.ObjectId.isValid(carId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Car ID"
                });
            }

            filter.car = carId;
        }

        if (vendorId) {
            if (!mongoose.Types.ObjectId.isValid(vendorId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Vendor ID"
                });
            }

            filter.owner = vendorId;
        }

        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            const [matchingUsers, matchingCars, matchingVendors] = await Promise.all([
                User.find({
                    $or: [
                        { name: searchRegex },
                        { email: searchRegex }
                    ]
                }).select("_id"),

                Car.find({
                    $or: [
                        { brand: searchRegex },
                        { model: searchRegex }
                    ]
                }).select("_id"),

                Vendor.find({
                    $or: [
                        { name: searchRegex },
                        { email: searchRegex }
                    ]
                }).select("_id")
            ]);

            const searchConditions = [
                { comment: searchRegex }
            ];

            if (mongoose.Types.ObjectId.isValid(search.trim())) {
                searchConditions.push({
                    _id: search.trim()
                });
            }

            if (matchingUsers.length) {
                searchConditions.push({
                    user: { $in: matchingUsers.map(item => item._id) }
                });
            }

            if (matchingCars.length) {
                searchConditions.push({
                    car: { $in: matchingCars.map(item => item._id) }
                });
            }

            if (matchingVendors.length) {
                searchConditions.push({
                    owner: { $in: matchingVendors.map(item => item._id) }
                });
            }

            filter.$or = searchConditions;
        }

        const [reviews, totalReviews] = await Promise.all([
            Review.find(filter)
                .populate("user", "name email")
                .populate("car", "brand model image")
                .populate("owner", "name email")
                .populate("booking", "pickupDate returnDate status")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Review.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: "Reviews Fetched Successfully",
            totalReviews,
            currentPage: page,
            totalPages: Math.ceil(totalReviews / limit),
            reviews
        });

    } catch (error) {
        console.log("Admin View All Reviews Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};


// 2. View Single Review Details

export const viewAdminReviewDetails = async (req, res) => {
    try {
        const { reviewId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Review ID"
            });
        }

        const review = await Review.findById(reviewId)
            .populate("user", "name email mobile")
            .populate("car")
            .populate("owner", "name email mobile businessName")
            .populate("booking");

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Review Details Fetched Successfully",
            review
        });

    } catch (error) {
        console.log("Admin Review Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};


// 3. Delete Inappropriate Review

export const deleteAdminReview = async (req, res) => {
    try {
        const { reviewId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(reviewId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Review ID"
            });
        }

        const review = await Review.findById(reviewId);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review Not Found"
            });
        }

        await Review.findByIdAndDelete(reviewId);

        return res.status(200).json({
            success: true,
            message: "Review Deleted Successfully"
        });

    } catch (error) {
        console.log("Admin Delete Review Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};