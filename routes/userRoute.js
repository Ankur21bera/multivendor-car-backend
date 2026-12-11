// import express from "express";
// import {addReview, addToWishlist, cancelBooking, createBooking, createCODPayment, createRazorpayOrder, createStripeSession, deleteAllNotifications, deleteNotification, downloadBookingInvoice, filterCars, forgotPassword, getMyPayments, getPaymentDetails, getUnreadNotificationCount, getUserProfile, loginUser, markAllNotificationsAsRead, markNotificationAsRead, registerUser, removeFromWishlist, rescheduleBooking, resendOtp, resetPassword, searchCars, sortCars, updateUserProfile, verifyOtp, verifyRazorpayPayment, viewAllCars, viewBookingDetails, viewCarDetails, viewCarReviews, viewCarVendorDetails, viewMyBookings, viewMyNotifications, viewMyReviews, viewMyWishlist } from "../controllers/userController.js";
// import upload from "../middlewares/upload.js";
// import authUser from "../middlewares/authUser.js";
// import { viewVendorDetails } from "../controllers/adminController.js";
// import { checkCarAvailability } from "../controllers/vendorController.js";



// const userRouter = express.Router();
// userRouter.post("/register",upload.single("image"),registerUser);
// userRouter.post("/login",loginUser);
// userRouter.post("/forgot-password",forgotPassword);
// userRouter.post("/verify-otp",verifyOtp);
// userRouter.post("/resend-otp",resendOtp);
// userRouter.post("/reset-password",resetPassword);
// userRouter.get("/profile",authUser,getUserProfile);
// userRouter.put("/update-profile",authUser,upload.single("image"),updateUserProfile);
// userRouter.get("/view-cars",viewAllCars);
// userRouter.get("/search",searchCars);
// userRouter.get("/filter",filterCars);
// userRouter.get("/sort",sortCars);
// userRouter.get("/vendor-details/:carId", viewCarVendorDetails);
// userRouter.get("/view-cars/:carId",viewCarDetails);
// userRouter.get("/check/:carId",checkCarAvailability);
// userRouter.post("/create-booking",authUser,createBooking);
// userRouter.get("/my-bookings",authUser,viewMyBookings);
// userRouter.get("/details/:bookingId",authUser,viewBookingDetails);
// userRouter.patch("/cancel/:bookingId",authUser,cancelBooking);
// userRouter.patch("/reschedule/:bookingId",authUser,rescheduleBooking);
// userRouter.get("/invoice/:bookingId",authUser,downloadBookingInvoice);
// userRouter.post("/add/:bookingId",authUser,addReview);
// userRouter.get("/car/:carId",viewCarReviews);
// userRouter.get("/my-reviews",authUser,viewMyReviews);
// userRouter.post("/add-wishlist/:carId", authUser, addToWishlist);
// userRouter.get("/my-wishlist", authUser, viewMyWishlist);
// userRouter.delete("/remove/:carId", authUser, removeFromWishlist);
// userRouter.get("/my-notifications",authUser,viewMyNotifications);
// userRouter.get("/unread-count",authUser,getUnreadNotificationCount);
// userRouter.patch("/read-all",authUser,markAllNotificationsAsRead);
// userRouter.patch("/read/:notificationId",authUser,markNotificationAsRead);
// userRouter.delete("/delete-all",authUser,deleteAllNotifications);
// userRouter.delete("/delete/:notificationId",authUser,deleteNotification);
// userRouter.post("/cod", authUser, createCODPayment);
// userRouter.post("/razorpay/create-order", authUser, createRazorpayOrder);
// userRouter.post("/razorpay/verify", authUser, verifyRazorpayPayment);
// userRouter.post("/stripe/create-session", authUser, createStripeSession);
// userRouter.get("/my-payments", authUser, getMyPayments);
// userRouter.get("/details/:paymentId", authUser, getPaymentDetails);


// export default userRouter;


import express from "express";

import {
    addReview,
    addToWishlist,
    cancelBooking,
    createBooking,
    createCODPayment,
    createRazorpayOrder,
    createStripeSession,
    deleteAllNotifications,
    deleteNotification,
    downloadBookingInvoice,
    filterCars,
    forgotPassword,
    getMyPayments,
    getPaymentDetails,
    getUnreadNotificationCount,
    getUserProfile,
    loginUser,
    markAllNotificationsAsRead,
    markNotificationAsRead,
    registerUser,
    removeFromWishlist,
    rescheduleBooking,
    resendOtp,
    resetPassword,
    searchCars,
    sortCars,
    updateUserProfile,
    verifyOtp,
    verifyRazorpayPayment,
    viewAllCars,
    viewBookingDetails,
    viewCarDetails,
    viewCarReviews,
    viewCarVendorDetails,
    viewMyBookings,
    viewMyNotifications,
    viewMyReviews,
    viewMyWishlist,
} from "../controllers/userController.js";

import upload from "../middlewares/upload.js";
import authUser from "../middlewares/authUser.js";
import { checkCarAvailability } from "../controllers/vendorController.js";

const userRouter = express.Router();

// Authentication
userRouter.post("/register", upload.single("image"), registerUser);
userRouter.post("/login", loginUser);
userRouter.post("/forgot-password", forgotPassword);
userRouter.post("/verify-otp", verifyOtp);
userRouter.post("/resend-otp", resendOtp);
userRouter.post("/reset-password", resetPassword);

// User Profile
userRouter.get("/profile", authUser, getUserProfile);
userRouter.put("/update-profile", authUser, upload.single("image"), updateUserProfile);

// Cars
userRouter.get("/view-cars", viewAllCars);
userRouter.get("/search", searchCars);
userRouter.get("/filter", filterCars);
userRouter.get("/sort", sortCars);
userRouter.get("/view-cars/:carId", viewCarDetails);
userRouter.get("/vendor-details/:carId", viewCarVendorDetails);
userRouter.get("/check/:carId", checkCarAvailability);

// Bookings
userRouter.post("/create-booking", authUser, createBooking);
userRouter.get("/my-bookings", authUser, viewMyBookings);
userRouter.get("/details/:bookingId", authUser, viewBookingDetails);
userRouter.patch("/cancel/:bookingId", authUser, cancelBooking);
userRouter.patch("/reschedule/:bookingId", authUser, rescheduleBooking);
userRouter.get("/invoice/:bookingId", authUser, downloadBookingInvoice);

// Reviews
userRouter.post("/add/:bookingId", authUser, addReview);
userRouter.get("/car/:carId", viewCarReviews);
userRouter.get("/my-reviews", authUser, viewMyReviews);

// Wishlist
userRouter.post("/add-wishlist/:carId", authUser, addToWishlist);
userRouter.get("/my-wishlist", authUser, viewMyWishlist);
userRouter.delete("/remove/:carId", authUser, removeFromWishlist);

// Notifications
userRouter.get("/my-notifications", authUser, viewMyNotifications);
userRouter.get("/unread-count", authUser, getUnreadNotificationCount);
userRouter.patch("/read-all", authUser, markAllNotificationsAsRead);
userRouter.patch("/read/:notificationId", authUser, markNotificationAsRead);
userRouter.delete("/delete-all", authUser, deleteAllNotifications);
userRouter.delete("/delete/:notificationId", authUser, deleteNotification);

// Payments
userRouter.post("/cod", authUser, createCODPayment);
userRouter.post("/razorpay/create-order", authUser, createRazorpayOrder);
userRouter.post("/razorpay/verify", authUser, verifyRazorpayPayment);
userRouter.post("/stripe/create-session", authUser, createStripeSession);
userRouter.get("/my-payments", authUser, getMyPayments);

// Fixed: Separate payment details URL
userRouter.get("/payment-details/:paymentId", authUser, getPaymentDetails);

export default userRouter;
