import express from 'express';
import { adminLogin, approveVendor, blockCar, blockUser, blockVendor, deleteAdminReview, forgotAdminPassword, generateAdmin, getAdminBookingStats, getAdminDashboard, rejectVendor, resendAdminOtp, resetAdminPassword, unblockCar, unblockUser, unblockVendor, verifyAdminOtp, viewAdminBookingPayment, viewAdminCarDetails, viewAdminReviewDetails, viewAllBookings, viewAllReviews, viewAllUsers, viewAllVendors, viewUserBookingHistory, viewUserDetails, viewVendorBookingDetails, viewVendorDetails } from '../controllers/adminController.js';
import authAdmin from '../middlewares/authAdmin.js';
import { viewAllCars } from '../controllers/userController.js';


const adminRouter = express.Router();

adminRouter.post("/generate", generateAdmin);
adminRouter.post("/login", adminLogin);
adminRouter.post("/forgot-password", forgotAdminPassword);
adminRouter.post("/verify-otp", verifyAdminOtp);
adminRouter.post("/resend-otp", resendAdminOtp);
adminRouter.post("/reset-password", resetAdminPassword);
adminRouter.get("/vendors",authAdmin,viewAllVendors);
adminRouter.get("/vendor/:vendorId",authAdmin,viewVendorDetails);
adminRouter.put("/approve-vendor/:vendorId",authAdmin,approveVendor);
adminRouter.put("/reject-vendor/:vendorId",authAdmin,rejectVendor);
adminRouter.put("/block-vendor/:vendorId",authAdmin,blockVendor);
adminRouter.put("/unblock-vendor/:vendorId",authAdmin,unblockVendor);
adminRouter.get("/users",authAdmin,viewAllUsers);
adminRouter.get("/user/:userId",authAdmin,viewUserDetails);
adminRouter.put("/block-user/:userId",authAdmin,blockUser);
adminRouter.put("/unblock-user/:userId",authAdmin,unblockUser);
adminRouter.get("/user-bookings/:userId",authAdmin,viewUserBookingHistory);
adminRouter.get("/cars", authAdmin, viewAllCars);
adminRouter.get("/car/:carId", authAdmin, viewAdminCarDetails);
adminRouter.put("/block-car/:carId", authAdmin, blockCar);
adminRouter.put("/unblock-car/:carId", authAdmin, unblockCar);
adminRouter.get("/bookings", authAdmin, viewAllBookings);
adminRouter.get("/booking-stats", authAdmin, getAdminBookingStats);
adminRouter.get("/booking/:bookingId",authAdmin,viewVendorBookingDetails);
adminRouter.get("/booking-payment/:bookingId",authAdmin,viewAdminBookingPayment);
adminRouter.get("/dashboard", authAdmin, getAdminDashboard);
adminRouter.get("/reviews", authAdmin, viewAllReviews);
adminRouter.get("/review/:reviewId",authAdmin,viewAdminReviewDetails);
adminRouter.delete("/delete-review/:reviewId",authAdmin,deleteAdminReview);
export default adminRouter;