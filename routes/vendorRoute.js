import express from 'express';
import { addCar, addCarUnavailableDates, cancelVendorBooking, completeVendorBookings, confirmCODPaymentReceived, confirmVendorBookings, deleteAllVendorNotifications, deleteCar, deleteCarUnavailableDates, deleteVendorNotification, forgotVendorPassword, getVendorDashboard, getVendorMonthlyEarnings, getVendorPaymentSummary, getVendorRatingBreakdown, getVendorRatingSummary, getVendorUnreadNotificationCount, loginVendor, markAllVendorNotificationsAsRead, markVendorNotificationAsRead, registerVendor, rejectVendorBooking, resendVendorOtp, resetVendorPassword, updateCar, updateCarAvailability, updateVendorProfile, verifyVendorOtp, viewActiveVendorBookings, viewAllVendorBookings, viewAllVendorPayments, viewAllVendorReviews, viewCarAvailabilityCalendar, viewCarDetails, viewCompletedVendorBookings, viewLatestVendorReviews, viewPendingBookingRequests, viewPendingCODPayments, viewRecentVendorBookings, viewVendorBookingDetails, viewVendorBookingHistory, viewVendorCarReviews, viewVendorCars, viewVendorNotifications, viewVendorPaidPayments, viewvendorPaymentDetails, viewVendorProfile, viewVendorReviewDetails } from '../controllers/vendorController.js';
import upload from '../middlewares/upload.js';
import authVendor from '../middlewares/authVendor.js';


const vendorRouter = express.Router();

vendorRouter.post("/register-vendor",upload.single("businessLogo"),registerVendor);
vendorRouter.post("/login-vendor",loginVendor);
vendorRouter.post("/forgot-vendor",forgotVendorPassword);
vendorRouter.post("/resend-otp",resendVendorOtp);
vendorRouter.post("/verify-otp",verifyVendorOtp);
vendorRouter.post("/reset-password",resetVendorPassword);
vendorRouter.get("/profile", authVendor, viewVendorProfile);
vendorRouter.put("/update-profile",authVendor,upload.single("businessLogo"),updateVendorProfile);
vendorRouter.post("/add-car",authVendor,upload.single("image"),addCar);
vendorRouter.get("/my-cars",authVendor,viewVendorCars);
vendorRouter.get("/my-cars/:carId",authVendor,viewCarDetails);
vendorRouter.delete("/delete-cars/:carId",authVendor,deleteCar);
vendorRouter.put("/update-car/:carId",authVendor,upload.single("image"),updateCar);
vendorRouter.patch("/availability/:carId",authVendor,updateCarAvailability);
vendorRouter.post("/add-unavailable-dates", authVendor, addCarUnavailableDates);
vendorRouter.get("/calendar/:carId", authVendor, viewCarAvailabilityCalendar);
vendorRouter.delete("/delete-unavailable-dates/:availabilityId",authVendor,deleteCarUnavailableDates);
vendorRouter.get("/my-notifications",authVendor,viewVendorNotifications);
vendorRouter.get("/unread-count",authVendor,getVendorUnreadNotificationCount);
vendorRouter.patch("/read/:notificationId",authVendor,markVendorNotificationAsRead);
vendorRouter.patch("/read-all",authVendor,markAllVendorNotificationsAsRead);
vendorRouter.delete("/delete/:notificationId",authVendor,deleteVendorNotification);
vendorRouter.delete("/delete-all",authVendor,deleteAllVendorNotifications);
vendorRouter.get("/bookings",authVendor,viewAllVendorBookings);
vendorRouter.get("/booking/:bookingId",authVendor,viewVendorBookingDetails);
vendorRouter.get("/pending-bookings",authVendor,viewPendingBookingRequests);
vendorRouter.patch("/confirm-booking/:bookingId",authVendor,confirmVendorBookings);
vendorRouter.patch("/reject-booking/:bookingId",authVendor,rejectVendorBooking);
vendorRouter.get("/active-bookings",authVendor,viewActiveVendorBookings);
vendorRouter.get("/completed-bookings",authVendor,viewCompletedVendorBookings);
vendorRouter.patch("/cancel-booking/:bookingId",authVendor,cancelVendorBooking);
vendorRouter.patch("/complete-booking/:bookingId",authVendor,completeVendorBookings);
vendorRouter.get("/booking-history",authVendor,viewVendorBookingHistory);
vendorRouter.get("/payments",authVendor,viewAllVendorPayments);
vendorRouter.get("/payment/:paymentId",authVendor,viewvendorPaymentDetails);
vendorRouter.get("/pending-cod-payments",authVendor,viewPendingCODPayments);
vendorRouter.patch("/confirm-cod-payment/:paymentId",authVendor,confirmCODPaymentReceived);
vendorRouter.get("/payment-summary",authVendor,getVendorPaymentSummary);
vendorRouter.get("/paid-payments",authVendor,viewVendorPaidPayments);
vendorRouter.get("/reviews",authVendor,viewAllVendorReviews);
vendorRouter.get("/review/:reviewId",authVendor,viewVendorReviewDetails);
vendorRouter.get("/car-reviews/:carId",authVendor,viewVendorCarReviews);
vendorRouter.get("/rating-summary",authVendor,getVendorRatingSummary);
vendorRouter.get("/rating-breakdown",authVendor,getVendorRatingBreakdown);
vendorRouter.get("/latest-reviews",authVendor,viewLatestVendorReviews);
vendorRouter.get("/dashboard", authVendor, getVendorDashboard);
vendorRouter.get("/recent-bookings",authVendor,viewRecentVendorBookings);
vendorRouter.get("/monthly-earnings",authVendor,getVendorMonthlyEarnings);


export default vendorRouter;