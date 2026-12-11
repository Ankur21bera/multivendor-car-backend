import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import streamifier from "streamifier";
import { v2 as cloudinary } from "cloudinary";
import User from "../models/User.js";
import { sendOtpEmail } from "../config/nodemailer.js";
import Car from "../models/Car.js";
import Vendor from "../models/Vendor.js";
import mongoose from "mongoose";
import carAvailability from "../models/carAvailability.js";
import Booking from "../models/Booking.js";
import PDFDocument from "pdfkit";
import Review from "../models/Review.js";
import Wishlist from "../models/Wishlist.js";
import Notification from "../models/notification.js";
import createNotification from "../middlewares/userNotification.js";
import razorpay, {razorpayKeySecret} from "../middlewares/razorpay.js";
import stripe from "../middlewares/stripe.js";
import Payment from "../models/Payment.js";


const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const uploadImage = async (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "car-rental/users", resource_type: "image" },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        resolve(result);
      },
    );
    streamifier.createReadStream(file.buffer).pipe(stream);
  });
};

const hashOtp = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};

const validatePassword = (password) => {
  return (
    typeof password === "string" &&
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
};

// --register-user--

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, gender, mobile, address } = req.body;
    if (!name || !email || !password || !gender || !mobile || !address) {
      return res
        .status(400)
        .json({ success: false, message: "Please Fill All Required Fields" });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter A Valid Email" });
    }
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "User Is Already Exist" });
    }
    if (!validatePassword(password)) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character",
        });
    }
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Profile Image Is Required" });
    }
    let parsedAddress = address;
    if (typeof address === "string") {
      try {
        parsedAddress = JSON.parse(address);
      } catch (error) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid Address Format" });
      }
    }
    const { street, city, district, state, pincode } = parsedAddress || {};
    if (!street || !city || !district || !state || !pincode) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Complete Address" });
    }
    const uploadedImage = await uploadImage(req.file);
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      gender,
      mobile,
      address: parsedAddress,
      image: uploadedImage.secure_url,
      imagePublicId: uploadedImage.public_id,
    });
    const token = generateToken(user._id);
    return res.status(201).json({
      success: true,
      message: "Registration Successfull",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        gender: user.gender,
        mobile: user.mobile,
        address: user.address,
        image: user.image,
        role: user.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

// export const loginUser = async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     if (!email || !password) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Please Fill Email And Password" });
//     }
//     const user = await User.findOne({
//       email: email.toLowerCase().trim(),
//     }).select("+password");
//     if (!user) {
//       return res
//         .status(404)
//         .json({ success: false, message: "User Not Found" });
//     }
//     const isPasswordMatch = await bcrypt.compare(password, user.password);
//     if (!isPasswordMatch) {
//       return res
//         .status(401)
//         .json({ success: false, message: "Incorrect Password" });
//     }
//     const token = generateToken(user._id);
//     return res.status(200).json({
//       success: true,
//       message: "Login Successfull",
//       token,
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         gender: user.gender,
//         mobile: user.mobile,
//         address: user.address,
//         image: user.image,
//         role: user.role,
//       },
//     });
//   } catch (error) {
//     console.log(error);
//     return res
//       .status(500)
//       .json({ success: false, message: "Something Went Wrong" });
//   }
// };


export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please Fill Email And Password"
            });
        }
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User Not Found"
            });
        }
        if (user.isBlocked === true) {
            return res.status(403).json({
                success: false,
                message: "Your Account Has Been Blocked By Admin"
            });
        }
        const isPasswordMatch = await bcrypt.compare(
            password,
            user.password
        );
        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Incorrect Password"
            });
        }
        const token = generateToken(user._id);
        return res.status(200).json({
            success: true,
            message: "Login Successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                gender: user.gender,
                mobile: user.mobile,
                address: user.address,
                image: user.image,
                role: user.role,
                isBlocked: user.isBlocked || false
            }
        });
    } catch (error) {
        console.log("User Login Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};


export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Email Address" });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Email Not Found" });
    }
    const otp = crypto.randomInt(100000, 1000000).toString();
    user.resetOtp = hashOtp(otp);
    user.resetOtpExpires = new Date(Date.now() + 60 * 1000);
    user.resetOtpVerified = false;
    await user.save();
    await sendOtpEmail(user.email, otp);
    return res
      .status(200)
      .json({ success: true, message: "Otp Sent Successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Please Enter Email And OTP.",
      });
    }
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+resetOtp +resetOtpExpires +resetOtpVerified");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }
    if (!user.resetOtp) {
      return res.status(400).json({
        success: false,
        message: "Please Request OTP First",
      });
    }
    if (!user.resetOtpExpires || user.resetOtpExpires.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP Expired. Please Resend OTP.",
      });
    }
    if (user.resetOtp !== hashOtp(otp.toString())) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }
    user.resetOtpVerified = true;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "OTP Verified Successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email Is Required" });
    }
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+resetOtp +resetOtpExpires +resetOtpVerified");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Email Not Found" });
    }
    if (!user.resetOtp) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Please Request Forgot Password First",
        });
    }
    if (user.resetOtpVerified) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Otp Already Verified Please Reset Password",
        });
    }
    const otp = crypto.randomInt(100000, 1000000).toString();
    user.resetOtp = hashOtp(otp);
    user.resetOtpExpires = new Date(Date.now() + 60 * 1000);
    user.resetOtpVerified = false;
    await user.save();
    await sendOtpEmail(user.email, otp);
    return res
      .status(200)
      .json({ success: true, message: "Resend Otp Successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;
    if (!email || !newPassword || !confirmPassword) {
      return res
        .status(400)
        .json({ success: false, message: "All Fields Are Required" });
    }
    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .json({ success: false, message: "Password Is Not Match" });
    }
    if (!validatePassword(newPassword)) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character",
        });
    }
    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+resetOtp +resetOtpExpires +resetOtpVerified");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found" });
    }
    if (!user.resetOtpVerified) {
      return res
        .status(400)
        .json({ success: false, message: "Please Verify Otp First" });
    }
    user.password = await bcrypt.hash(newPassword, 12);
    user.resetOtp = null;
    user.resetOtpExpires = null;
    user.resetOtpVerified = false;
    await user.save();
    return res
      .status(200)
      .json({ success: true, message: "Password Reset Successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Profile Fetched Successfully", user });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { name, gender, mobile, address } = req.body;
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User Not Found",
      });
    }
    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Name Cannot Be Empty",
        });
      }
      user.name = name.trim();
    }
    if (gender !== undefined) {
      if (!["Male", "Female", "Other"].includes(gender)) {
        return res.status(400).json({
          success: false,
          message: "Please Enter Valid Gender",
        });
      }
      user.gender = gender;
    }
    if (mobile !== undefined) {
      if (!/^[6-9]\d{9}$/.test(mobile)) {
        return res.status(400).json({
          success: false,
          message: "Please Enter Valid Mobile Number",
        });
      }
      user.mobile = mobile;
    }
    if (address !== undefined) {
      let parsedAddress = address;
      if (typeof address === "string") {
        try {
          parsedAddress = JSON.parse(address);
        } catch (error) {
          return res.status(400).json({
            success: false,
            message: "Invalid Address Format",
          });
        }
      }
      if (
        !parsedAddress ||
        typeof parsedAddress !== "object" ||
        Array.isArray(parsedAddress)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid Address Format",
        });
      }
      const addressFields = ["street", "city", "district", "state", "pincode"];
      for (const field of addressFields) {
        if (parsedAddress[field] !== undefined) {
          user.address[field] = parsedAddress[field];
        }
      }
    }
    if (req.file) {
      const uploadedImage = await uploadImage(req.file);
      if (user.imagePublicId) {
        try {
          await cloudinary.uploader.destroy(user.imagePublicId);
        } catch (imageError) {
          console.log(imageError);
        }
      }
      user.image = uploadedImage.secure_url;
      user.imagePublicId = uploadedImage.public_id;
    }
    await user.save();
    const updatedUser = user.toObject();
    delete updatedUser.password;
    delete updatedUser.resetOtp;
    delete updatedUser.resetOtpExpires;
    delete updatedUser.resetOtpVerified;
    return res.status(200).json({
      success: true,
      message: "Profile Updated Successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

const getApprovedVendorsIds = async () => {
    return await Vendor.find({
        verificationStatus: "Approved",
        isBlocked: { $ne: true }
    }).distinct("_id");
};

const getPagination = (req) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
  return { page, limit, skip: (page - 1) * limit };
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const sendCarList = async (
  res,
  query,
  pagination,
  sort = { createdAt: -1 },
) => {
  const totalCars = await Car.countDocuments(query);
  const cars = await Car.find(query)
    .populate("owner", "name businessName businessLogo")
    .sort(sort)
    .skip(pagination.skip)
    .limit(pagination.limit)
    .lean();
  return res
    .status(200)
    .json({
      success: true,
      totalCars,
      currentPage: pagination.page,
      totalPages: Math.ceil(totalCars / pagination.limit),
      cars,
    });
};


export const viewAllCars = async (req, res) => {
  try {
    const approvedVendorIds = await getApprovedVendorsIds();

    const pagination = getPagination(req);

    const query = {
      owner: { $in: approvedVendorIds },
      $or: [
        { isBlocked: false },
        { isBlocked: { $exists: false } }
      ]
    };

    return await sendCarList(res, query, pagination);

  } catch (error) {
    console.log("View All Cars Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something Went Wrong"
    });
  }
};


export const searchCars = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || !q.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please Enter Search Keyword",
            });
        }

        const approvedVendorIds = await getApprovedVendorsIds();
        const pagination = getPagination(req);
        const searchRegex = new RegExp(escapeRegex(q.trim()), "i");

        const query = {
            owner: { $in: approvedVendorIds },
            isBlocked: { $ne: true },
            $or: [
                { brand: searchRegex },
                { model: searchRegex },
                { location: searchRegex },
                { category: searchRegex },
                { description: searchRegex },
            ],
        };

        return await sendCarList(res, query, pagination);

    } catch (error) {
        console.log("Search Cars Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong",
        });
    }
};

export const filterCars = async (req, res) => {
  try {
    const {
      category,
      fuel_type,
      transmission,
      location,
      minPrice,
      maxPrice,
      minSeats,
      maxSeats,
      year,
      isAvailable,
    } = req.query;
    const approvedVendorIds = await getApprovedVendorsIds();

const pagination = getPagination(req);
const query = {
    owner: { $in: approvedVendorIds },
    isBlocked: { $ne: true },
};
   if (category) {
    query.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
    };
}
    if (fuel_type) query.fuel_type = fuel_type;
    if (transmission) query.transmission = transmission;
    if (location) {
      query.location = {
        $regex: escapeRegex(location.trim()),
        $options: "i",
      };
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
      query.pricePerDay = {};
      if (minPrice !== undefined) {
        const min = Number(minPrice);
        if (!Number.isFinite(min) || min < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid Minimum Price",
          });
        }
        query.pricePerDay.$gte = min;
      }
      if (maxPrice !== undefined) {
        const max = Number(maxPrice);
        if (!Number.isFinite(max) || max < 0) {
          return res.status(400).json({
            success: false,
            message: "Invalid Maximum Price",
          });
        }

        query.pricePerDay.$lte = max;
      }
      if (
        query.pricePerDay.$gte !== undefined &&
        query.pricePerDay.$lte !== undefined &&
        query.pricePerDay.$gte > query.pricePerDay.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum Price Cannot Be Greater Than Maximum Price",
        });
      }
    }
    if (minSeats !== undefined || maxSeats !== undefined) {
      query.seating_capacity = {};
      if (minSeats !== undefined) {
        const min = Number(minSeats);
        if (!Number.isInteger(min) || min < 2) {
          return res.status(400).json({
            success: false,
            message: "Invalid Minimum Seats",
          });
        }
        query.seating_capacity.$gte = min;
      }
      if (maxSeats !== undefined) {
        const max = Number(maxSeats);
        if (!Number.isInteger(max) || max > 10) {
          return res.status(400).json({
            success: false,
            message: "Invalid Maximum Seats",
          });
        }
        query.seating_capacity.$lte = max;
      }
      if (
        query.seating_capacity.$gte !== undefined &&
        query.seating_capacity.$lte !== undefined &&
        query.seating_capacity.$gte > query.seating_capacity.$lte
      ) {
        return res.status(400).json({
          success: false,
          message: "Minimum Seats Cannot Be Greater Than Maximum Seats",
        });
      }
    }
    if (year !== undefined) {
      const selectedYear = Number(year);
      if (!Number.isInteger(selectedYear)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Car Year",
        });
      }
      query.year = selectedYear;
    }
    if (isAvailable !== undefined) {
      if (!["true", "false"].includes(isAvailable)) {
        return res.status(400).json({
          success: false,
          message: "isAvailable Must Be true Or false",
        });
      }
      query.isAvailable = isAvailable === "true";
    }
    return await sendCarList(res, query, pagination);
  } catch (error) {
    console.log("Filter Cars Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const sortCars = async (req, res) => {
  try {
    const { sortBy = "latest" } = req.query;
    const sortOptions = {
      latest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      priceLow: { pricePerDay: 1 },
      priceHigh: { pricePerDay: -1 },
      ratingHigh: { rating: -1 },
      ratingLow: { rating: 1 },
      yearHigh: { year: -1 },
      yearLow: { year: 1 },
    };
    if (!sortOptions[sortBy]) {
      return res.status(400).json({
        success: false,
        message: "Invalid Sort Option",
        allowedSortOptions: Object.keys(sortOptions),
      });
    }
    const approvedVendorIds = await getApprovedVendorsIds();

const pagination = getPagination(req);
const query = {
    owner: { $in: approvedVendorIds },
    isBlocked: { $ne: true },
};
    return await sendCarList(res, query, pagination, sortOptions[sortBy]);
  } catch (error) {
    console.log("Sort Cars Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const viewCarDetails = async (req, res) => {
    try {
        const { carId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car ID",
            });
        }

        const approvedVendorIds = await getApprovedVendorsIds();

       const car = await Car.findOne({
    _id: carId,
    owner: { $in: approvedVendorIds },
    isBlocked: { $ne: true }
}).populate("owner", "name businessName businessLogo");

        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Car Details Fetched Successfully",
            car,
        });

    } catch (error) {
        console.log("View Car Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong",
        });
    }
};

export const viewCarVendorDetails = async (req, res) => {
    try {
        const { carId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car ID",
            });
        }

        const approvedVendorIds = await getApprovedVendorsIds();
        const car = await Car.findOne({
    _id: carId,
    owner: { $in: approvedVendorIds },
    isBlocked: { $ne: true }
}).select("owner");

        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found",
            });
        }

       const vendor = await Vendor.findOne({
    _id: car.owner,
    verificationStatus: "Approved",
    isBlocked: { $ne: true }
}).select("name businessName businessLogo address");
        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor Not Found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Vendor Details Fetched Successfully",
            vendor,
        });

    } catch (error) {
        console.log("View Car Vendor Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong",
        });
    }
};

const parseDate = (date) => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }
  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return null;
  }
  return parsedDate;
};

const calculateDays = (pickupDate, returnDate) => {
  return (returnDate.getTime() - pickupDate.getTime()) / (1000 * 60 * 60 * 24);
};


const checkAvailability = async (
    carId,
    pickupDate,
    returnDate,
    excludeBookingId = null,
) => {

    const car = await Car.findById(carId).select("isBlocked");

    if (!car || car.isBlocked) {
        return {
            available: false,
            message: "This Car Has Been Blocked By Admin",
        };
    }

    const unavailable = await carAvailability.findOne({
        carId,
        startDate: { $lt: returnDate },
        endDate: { $gt: pickupDate },
    });

    if (unavailable) {
        return {
            available: false,
            message: `Car is unavailable due to ${unavailable.type.toLowerCase()} dates`,
        };
    }

    const bookingQuery = {
        car: carId,
        status: { $in: ["pending", "confirmed"] },
        pickupDate: { $lt: returnDate },
        returnDate: { $gt: pickupDate },
    };

    if (excludeBookingId) {
        bookingQuery._id = { $ne: excludeBookingId };
    }

    const existingBooking = await Booking.findOne(bookingQuery);

    if (existingBooking) {
        return {
            available: false,
            message: "Car is already booked for the selected dates",
        };
    }

    return { available: true };
};


export const createBooking = async (req, res) => {
    try {
        const {
            carId,
            pickupDate,
            returnDate,
            pickupLocation,
            mobileNumber,
            specialRequest,
        } = req.body;

        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Please Login First",
            });
        }

        if (
            !carId ||
            !pickupDate ||
            !returnDate ||
            !pickupLocation ||
            !mobileNumber
        ) {
            return res.status(400).json({
                success: false,
                message: "Please Fill All Required Fields",
            });
        }

        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car Id",
            });
        }

        const pickup = parseDate(pickupDate);
        const returning = parseDate(returnDate);

        if (!pickup || !returning) {
            return res.status(400).json({
                success: false,
                message: "Dates must be in YYYY-MM-DD format",
            });
        }

        if (returning <= pickup) {
            return res.status(400).json({
                success: false,
                message: "Return Date Must Be Greater Than Pickup Date",
            });
        }

        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        if (pickup < today) {
            return res.status(400).json({
                success: false,
                message: "Pickup Date Cannot Be In The Past",
            });
        }

        const mobile = String(mobileNumber).trim();

        if (!/^[0-9]{10,15}$/.test(mobile)) {
            return res.status(400).json({
                success: false,
                message: "Please Enter Valid Mobile Number",
            });
        }

        const car = await Car.findById(carId);

        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found",
            });
        }
        if (car.isBlocked) {
    return res.status(403).json({
        success: false,
        message: "This Car Has Been Blocked By Admin And Cannot Be Booked",
    });
}

        if (!car.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "This Car Is Not Available",
            });
        }

        const vendor = await Vendor.findOne({
            _id: car.owner,
            verificationStatus: "Approved",
            isBlocked: false,
        }).select("_id");

        if (!vendor) {
            return res.status(400).json({
                success: false,
                message: "Car Owner Is Not Approved Or Is Blocked",
            });
        }

        const availability = await checkAvailability(
            carId,
            pickup,
            returning
        );

        if (!availability.available) {
            return res.status(409).json({
                success: false,
                message: availability.message,
            });
        }
        const totalDays = calculateDays(pickup, returning);
        const pricePerDay = car.pricePerDay;
        const securityDeposit = car.securityDeposit || 0;
        const basePrice = totalDays * pricePerDay;
        const totalPrice = basePrice + securityDeposit;
        const booking = await Booking.create({
            car: car._id,
            user: req.userId,
            owner: car.owner,
            pickupDate: pickup,
            returnDate: returning,
            totalDays,
            pricePerDay,
            securityDeposit,
            totalPrice,
            pickupLocation: pickupLocation.trim(),
            mobileNumber: mobile,
            specialRequest: specialRequest || "",
            paymentMethod: "COD",
            paymentStatus: "pending",
            status: "pending",
        });
        await createNotification({
            recipient: vendor._id,
            recipientModel: "Vendor",
            type: "booking_request",
            title: "New Booking Request",
            message: "A customer has requested to book your car.",
            metadata: {
                bookingId: booking._id,
                carId: car._id,
                userId: req.userId
            }
        });
        return res.status(201).json({
            success: true,
            message: "Booking Request Created Successfully",
            priceDetails: {
                totalDays,
                pricePerDay,
                basePrice,
                securityDeposit,
                totalPrice,
            },
            booking,
        });
    } catch (error) {
        console.log("Create Booking Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong",
        });
    }
};


export const viewMyBookings = async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please Login First",
      });
    }
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;
    const filter = {
      user: req.userId,
    };
    if (req.query.status) {
      const allowedStatuses = [
        "pending",
        "confirmed",
        "cancelled",
        "completed",
      ];
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Booking Status",
        });
      }
      filter.status = req.query.status;
    }
    const [bookings, totalBookings] = await Promise.all([
      Booking.find(filter)
        .populate("car", "brand model image year category location pricePerDay")
        .populate("owner", "name businessName businessLogo")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Booking.countDocuments(filter),
    ]);
    return res.status(200).json({
      success: true,
      message: "Bookings Fetched Successfully",
      totalBookings,
      currentPage: page,
      totalPages: Math.ceil(totalBookings / limit),
      bookings,
    });
  } catch (error) {
    console.log("View My Bookings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewBookingDetails = async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please Login First",
      });
    }

    const { bookingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Booking Id",
      });
    }
    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.userId,
    })
      .populate("car")
      .populate("owner", "name businessName businessLogo address");
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking Not Found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Booking Details Fetched Successfully",
      booking,
    });
  } catch (error) {
    console.log("View Booking Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please Login First",
      });
    }
    const { bookingId } = req.params;
    const { cancellationReason } = req.body;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Booking Id",
      });
    }
    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.userId,
    });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking Not Found",
      });
    }
    if (!["pending", "confirmed"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: "This Booking Cannot Be Cancelled",
      });
    }
    if (booking.pickupDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Booking Cannot Be Cancelled After Pickup Date Has Started",
      });
    }
    booking.status = "cancelled";
    booking.cancelledBy = "user";
    booking.cancellationReason =
      cancellationReason?.trim() || "Cancelled by user";
    booking.cancelledAt = new Date();
    await booking.save();
    return res.status(200).json({
      success: true,
      message: "Booking Cancelled Successfully",
      booking,
    });
  } catch (error) {
    console.log("Cancel Booking Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const rescheduleBooking = async (req, res) => {
  try {
    // 1. Check Login
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please Login First",
      });
    }

    // 2. Get Booking ID and New Dates
    const { bookingId } = req.params;
    const { pickupDate, returnDate } = req.body;

    // 3. Validate Booking ID
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Booking Id",
      });
    }

    // 4. Check Required Dates
    if (!pickupDate || !returnDate) {
      return res.status(400).json({
        success: false,
        message: "New Pickup And Return Date Is Required",
      });
    }

    // 5. Parse Dates
    const pickup = parseDate(pickupDate);
    const returning = parseDate(returnDate);

    if (!pickup || !returning) {
      return res.status(400).json({
        success: false,
        message: "Dates Must Be In YYYY-MM-DD Format",
      });
    }

    // 6. Validate Date Range
    if (returning <= pickup) {
      return res.status(400).json({
        success: false,
        message: "Return Date Must Be After Pickup Date",
      });
    }

    // 7. Check Past Date
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (pickup < today) {
      return res.status(400).json({
        success: false,
        message: "New Pickup Date Cannot Be In The Past",
      });
    }

    // 8. Find User Booking
    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.userId,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking Not Found",
      });
    }

    // 9. Check Booking Status
    if (!["pending", "confirmed"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: "This Booking Cannot Be Rescheduled",
      });
    }
    if (booking.pickupDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Booking Cannot Be Rescheduled After Pickup Date Has Started",
      });
    }
    const availability = await checkAvailability(
      booking.car,
      pickup,
      returning,
      booking._id,
    );
    if (!availability.available) {
      return res.status(409).json({
        success: false,
        message: availability.message,
      });
    }
    const totalDays = calculateDays(pickup, returning);
    const basePrice = totalDays * booking.pricePerDay;
    const securityDeposit = booking.securityDeposit || 0;
    const totalPrice = basePrice + securityDeposit;
    booking.pickupDate = pickup;
    booking.returnDate = returning;
    booking.totalDays = totalDays;
    booking.totalPrice = totalPrice;
    await booking.save();
    return res.status(200).json({
      success: true,
      message: "Booking Rescheduled Successfully",
      priceDetails: {
        totalDays,
        pricePerDay: booking.pricePerDay,
        basePrice,
        securityDeposit,
        totalPrice,
      },
      booking,
    });
  } catch (error) {
    console.log("Reschedule Booking Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const downloadBookingInvoice = async (req, res) => {
  try {
    // 1. Check Login
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please Login First",
      });
    }

    // 2. Get Booking ID
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Booking Id",
      });
    }

    // 3. Find User Booking
    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.userId,
    })
      .populate("user", "name email mobile")
      .populate("car")
      .populate("owner", "name businessName businessLogo address");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking Not Found",
      });
    }

    // 4. Create PDF
    const doc = new PDFDocument({
      size: "A4",
      margin: 50,
    });

    // 5. Set Response Headers
    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Booking-Invoice-${booking._id}.pdf`,
    );

    doc.pipe(res);

    // 6. Invoice Heading
    doc
      .fontSize(24)
      .font("Helvetica-Bold")
      .text("CAR RENTAL INVOICE", { align: "center" });

    doc.moveDown();

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(`Invoice Date: ${new Date().toLocaleDateString("en-IN")}`);

    doc.text(`Booking ID: ${booking._id}`);

    doc.moveDown();

    // 7. User Details
    doc.fontSize(14).font("Helvetica-Bold").text("Customer Details");

    doc.moveDown(0.5);

    doc.fontSize(10).font("Helvetica");

    doc.text(`Name: ${booking.user?.name || "N/A"}`);
    doc.text(`Email: ${booking.user?.email || "N/A"}`);
    doc.text(`Mobile: ${booking.mobileNumber || "N/A"}`);

    doc.moveDown();

    // 8. Car Details
    doc.fontSize(14).font("Helvetica-Bold").text("Car Details");

    doc.moveDown(0.5);

    doc.fontSize(10).font("Helvetica");

    doc.text(`Car: ${booking.car?.brand || ""} ${booking.car?.model || "N/A"}`);
    doc.text(`Category: ${booking.car?.category || "N/A"}`);
    doc.text(`Year: ${booking.car?.year || "N/A"}`);
    doc.text(
      `Vendor: ${booking.owner?.businessName || booking.owner?.name || "N/A"}`,
    );

    doc.moveDown();

    // 9. Booking Details
    doc.fontSize(14).font("Helvetica-Bold").text("Booking Details");

    doc.moveDown(0.5);

    doc.fontSize(10).font("Helvetica");

    doc.text(`Pickup Date: ${booking.pickupDate.toLocaleDateString("en-IN")}`);
    doc.text(`Return Date: ${booking.returnDate.toLocaleDateString("en-IN")}`);
    doc.text(`Pickup Location: ${booking.pickupLocation}`);
    doc.text(`Total Days: ${booking.totalDays}`);
    doc.text(`Booking Status: ${booking.status}`);
    doc.text(`Payment Method: ${booking.paymentMethod}`);
    doc.text(`Payment Status: ${booking.paymentStatus}`);

    doc.moveDown();

    // 10. Price Details
    doc.fontSize(14).font("Helvetica-Bold").text("Price Details");

    doc.moveDown(0.5);

    doc.fontSize(10).font("Helvetica");

    const basePrice = booking.totalDays * booking.pricePerDay;
    const securityDeposit = booking.securityDeposit || 0;

    doc.text(`Price Per Day: Rs. ${booking.pricePerDay}`);
    doc.text(`Total Days: ${booking.totalDays}`);
    doc.text(`Base Price: Rs. ${basePrice}`);
    doc.text(`Security Deposit: Rs. ${securityDeposit}`);

    doc.moveDown();

    doc
      .fontSize(15)
      .font("Helvetica-Bold")
      .text(`Total Amount: Rs. ${booking.totalPrice}`);

    doc.moveDown(3);
    doc
      .fontSize(10)
      .font("Helvetica")
      .text("Thank you for choosing our car rental service!", {
        align: "center",
      });

    doc.end();
  } catch (error) {
    console.log("Booking Invoice Error:", error);
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable To Generate Booking Invoice",
      });
    }
    res.destroy(error);
  }
};

const updateCarRating = async (carId) => {
    const result = await Review.aggregate([
        {
            $match: {
                car: new mongoose.Types.ObjectId(carId)
            }
        },
        {
            $group: {
                _id: "$car",
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 }
            }
        }
    ]);
    const averageRating = result.length > 0
        ? Number(result[0].averageRating.toFixed(1))
        : 0;
    const totalReviews = result.length > 0
        ? result[0].totalReviews
        : 0;
    await Car.findByIdAndUpdate(carId, {
        rating: averageRating,
        totalReviews
    });
};

export const addReview = async(req,res) => {
  try {
    if(!req.userId){
      return res.status(401).json({success:false,message:"Please Login First"})
    }
    const {bookingId} = req.params;
    const {rating,comment} = req.body;
    if(!mongoose.Types.ObjectId.isValid(bookingId)){
      return res.status(400).json({success:false,message:"Invalid Booking Id"})
    }
    const numericRating = Number(rating);
    if(rating === undefined || rating === null || rating === "" || !Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5){
      return res.status(400).json({success:false,message:"Rating Must Be Between 1 And 5."})
    }
    if(comment && typeof comment !== "string"){
      return res.status(400).json({success:false,message:"Comment Must Be A String"})
    }
    if(comment && comment.trim().length > 1000){
      return res.status(400).json({success:false,message:"Comment Cannot Exceed 1000 Characters"})
    }
    const booking = await Booking.findOne({_id:bookingId,user:req.userId});
    if(!booking){
      return res.status(404).json({success:false,message:"Booking Not Found"})
    }
    if(booking.status !== "completed"){
      return res.status(400).json({success:false,message:"You Can Review Only Completed Bookings"})
    }
    if(booking.isReviewed){
      return res.status(400).json({success:false,message:"You Have Already Reviewed This Booking"})
    }
    const review = await Review.create({
      booking: booking._id,
      user: req.userId,
      car: booking.car,
      owner: booking.owner,
      rating: numericRating,
      comment: comment?.trim() || ""
    })
    booking.isReviewed = true;
    await booking.save();
    await updateCarRating(booking.car);
    return res.status(201).json({success:false,message:"Review Added Successfully",review});
  } catch (error) {
    console.log(error);
    return res.status(500).json({success:false,message:"Something Went Wrong"})
  }
}

export const viewCarReviews = async (req, res) => {
    try {
        const { carId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car Id"
            });
        }
        const car = await Car.findOne({
    _id: carId,
    isBlocked: { $ne: true }
});
        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found"
            });
        }
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50,Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;
        const filter = { car: carId };
        const [reviews, totalReviews] = await Promise.all([Review.find(filter).populate("user", "name").sort({ createdAt: -1 }).skip(skip).limit(limit),Review.countDocuments(filter)]);
        return res.status(200).json({
            success: true,
            message: "Car Reviews Fetched Successfully",
            averageRating: car.rating,
            totalReviews: car.totalReviews,
            currentPage: page,
            totalPages: Math.ceil(totalReviews / limit),
            reviews
        });
    } catch (error) {
        console.log("View Car Reviews Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const viewMyReviews = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Please Login First"
            });
        }

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        const filter = { user: req.userId };

        const [reviews, totalReviews] = await Promise.all([Review.find(filter)
                .populate("car", "brand model image year")
                .populate("booking", "pickupDate returnDate status")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Review.countDocuments(filter)
        ]);
        return res.status(200).json({
            success: true,
            message: "Your Reviews Fetched Successfully",
            totalReviews,
            currentPage: page,
            totalPages: Math.ceil(totalReviews / limit),
            reviews
        });
    } catch (error) {
        console.log("View My Reviews Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const addToWishlist = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Please Login First",
            });
        }

        const { carId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car Id",
            });
        }

        const approvedVendorIds = await getApprovedVendorsIds();

        const car = await Car.findOne({
            _id: carId,
            owner: { $in: approvedVendorIds },
            isBlocked: { $ne: true },
        });

        if (!car) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found Or Blocked By Admin",
            });
        }

        const existingWishlist = await Wishlist.findOne({
            user: req.userId,
            car: carId,
        });

        if (existingWishlist) {
            return res.status(409).json({
                success: false,
                message: "Car Already Exist In Your Wishlist",
            });
        }

        const wishlist = await Wishlist.create({
            user: req.userId,
            car: carId,
        });

        return res.status(201).json({
            success: true,
            message: "Car Added To Wishlist Successfully",
            wishlist,
        });

    } catch (error) {
        console.log("Add To Wishlist Error:", error);

        return res.status(500).json({
            success: false,
            message: "Something Went Wrong",
        });
    }
};

export const viewMyWishlist = async (req, res) => {
    try {
        // 1. Check Login
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Please Login First"
            });
        }
        const page = Math.max(1,parseInt(req.query.page) || 1);
        const limit = Math.min(50,Math.max(1, parseInt(req.query.limit) || 10));
        const skip = (page - 1) * limit;
        const [wishlist, totalWishlist] = await Promise.all([Wishlist.find({ user: req.userId }).populate({path: "car",populate:{path: "owner",select: "name businessName businessLogo"}}).sort({ createdAt: -1 }).skip(skip).limit(limit),Wishlist.countDocuments({ user: req.userId })]);
        return res.status(200).json({
            success: true,
            message: "Wishlist Fetched Successfully",
            totalWishlist,
            currentPage: page,
            totalPages: Math.ceil(totalWishlist / limit),
            wishlist
        });
    } catch (error) {
        console.log("View My Wishlist Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

export const removeFromWishlist = async (req, res) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Please Login First"
            });
        }
        const { carId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(carId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Car Id"
            });
        }
        const wishlist = await Wishlist.findOneAndDelete({
            user: req.userId,
            car: carId
        });
        if (!wishlist) {
            return res.status(404).json({
                success: false,
                message: "Car Not Found In Your Wishlist"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Car Removed From Wishlist Successfully"
        });

    } catch (error) {
        console.log("Remove From Wishlist Error:", error);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong"
        });
    }
};

// export const createNotification = async(req,res) => {
//   try {
//     const {recipient,recipientModel,type,title,message,link,metadata} = req.body;
//     if(!recipient || !recipientModel || !type || !title || !message || !link || !metadata){
//       return res.status(400).json({success:false,message:"Please Fill All Required Fields"})
//     }
//     if(!mongoose.Types.ObjectId.isValid(recipient)){
//       return res.status(400).json({success:false,message:"Invalid Recipient Id"})
//     }
//     const notification = await Notification.create({recipient,recipientModel,type,title,message,link,metadata})
//     return res.status(201).json({success:true,message:"Notification Created Successfully",notification});
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json({success:false,message:"Something Went Wrong"})
//   }
// }

export const viewMyNotifications = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));

        const skip = (page - 1) * limit;

        const filter = {
            recipient: req.userId,
            recipientModel: "User"
        };

        if (req.query.isRead !== undefined) {
            if (!["true", "false"].includes(req.query.isRead)) {
                return res.status(400).json({
                    success: false,
                    message: "isRead Must Be true Or false"
                });
            }

            filter.isRead = req.query.isRead === "true";
        }

        const [notifications, totalNotifications] = await Promise.all([
            Notification.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Notification.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            message: "Notifications Fetched Successfully",
            totalNotifications,
            currentPage: page,
            totalPages: Math.ceil(totalNotifications / limit),
            notifications
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const getUnreadNotificationCount = async (req, res) => {
    try {
        const unreadCount = await Notification.countDocuments({recipient:req.userId,recipientModel:"User",isRead:false});
        return res.status(200).json({
            success: true,
            unreadCount
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const markNotificationAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Notification Id"
            });
        }
        const notification = await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                recipient: req.userId,
                recipientModel: "User"
            },
            {
                isRead: true,
                readAt: new Date()
            },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification Marked As Read",
            notification
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const markAllNotificationsAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            {
                recipient: req.userId,
                recipientModel: "User",
                isRead: false
            },
            {
                isRead: true,
                readAt: new Date()
            }
        );
        return res.status(200).json({
            success: true,
            message: "All Notifications Marked As Read"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Notification Id"
            });
        }
        const notification = await Notification.findOneAndDelete({
            _id: notificationId,
            recipient: req.userId,
            recipientModel: "User"
        });
        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification Not Found"
            });
        }
        return res.status(200).json({
            success: true,
            message: "Notification Deleted Successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const deleteAllNotifications = async (req, res) => {
    try {
        await Notification.deleteMany({
            recipient: req.userId,
            recipientModel: "User"
        });
        return res.status(200).json({
            success: true,
            message: "All Notifications Deleted Successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const convertToPaise = (amount) => Math.round(Number(amount) * 100);

export const createCODPayment = async (req, res) => {
    try {
        const { bookingId } = req.body;
        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Booking Id"
            });
          }
        const booking = await Booking.findOne({
            _id: bookingId,
            user: req.userId
        });
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking Not Found"
            });
        }
        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled Booking Cannot Be Paid"
            });
        }
        if (booking.paymentStatus === "paid") {
            return res.status(400).json({
                success: false,
                message: "This Booking Is Already Paid"
            });
        }
        let payment = await Payment.findOne({
            booking: booking._id,
            user: req.userId,
            paymentMethod: "COD",
            status: "pending"
        });
        if (!payment) {
            payment = await Payment.create({
                booking: booking._id,
                user: booking.user,
                owner: booking.owner,
                paymentMethod: "COD",
                paymentType: "booking",
                amount: booking.totalPrice,
                currency: "INR",
                status: "pending"
            });
        }
        booking.paymentMethod = "COD";
        booking.paymentStatus = "pending";
        await booking.save();
        return res.status(201).json({
            success: true,
            message: "COD Payment Request Created Successfully",
            payment
        });
    } catch (error) {
        console.log("COD Payment Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const createRazorpayOrder = async (req, res) => {
    try {
        const { bookingId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Booking Id"
            });
        }

        if (!razorpay) {
            return res.status(503).json({
                success: false,
                message: "Razorpay Configuration Missing"
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            user: req.userId
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking Not Found"
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled Booking Cannot Be Paid"
            });
        }

        if (booking.paymentStatus === "paid") {
            return res.status(400).json({
                success: false,
                message: "Booking Is Already Paid"
            });
        }

        const amount = Number(booking.totalPrice);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid Booking Amount"
            });
        }

        // Payment attempt create karna
        const payment = await Payment.create({
            booking: booking._id,
            user: booking.user,
            owner: booking.owner,
            paymentMethod: "Razorpay",
            paymentType: "booking",
            amount,
            currency: "INR",
            status: "pending"
        });

        try {
            const order = await razorpay.orders.create({
                amount: convertToPaise(amount),
                currency: "INR",
                receipt: payment._id.toString(),
                notes: {
                    bookingId: booking._id.toString(),
                    paymentId: payment._id.toString(),
                    userId: req.userId.toString()
                }
            });

            payment.razorpayOrderId = order.id;
            payment.status = "created";
            await payment.save();

            booking.paymentMethod = "Razorpay";
            booking.paymentStatus = "pending";
            await booking.save();

            return res.status(201).json({
                success: true,
                message: "Razorpay Order Created Successfully",
                key: process.env.RAZORPAY_KEY_ID,
                order,
                payment
            });

        } catch (gatewayError) {
            payment.status = "failed";
            payment.failureReason = gatewayError.message;
            await payment.save();
            throw gatewayError;
        }

    } catch (error) {
        console.log("Razorpay Order Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 3. Verify Razorpay Payment

export const verifyRazorpayPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        // 1. Required details check
        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Razorpay Payment Details Are Required"
            });
        }

        // 2. Razorpay configuration check
        if (!razorpay || !razorpayKeySecret) {
            return res.status(503).json({
                success: false,
                message: "Razorpay Configuration Missing"
            });
        }

        // 3. Find payment record
        const payment = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            user: req.userId
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment Record Not Found"
            });
        }

        // 4. Already paid check
        if (payment.status === "paid") {
            return res.status(200).json({
                success: true,
                message: "Payment Already Verified",
                payment
            });
        }

        // 5. Generate expected signature
        const body =
            razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac("sha256", razorpayKeySecret)
            .update(body)
            .digest("hex");

        // 6. Verify signature safely
        const signatureBuffer = Buffer.from(
            razorpay_signature,
            "hex"
        );

        const expectedBuffer = Buffer.from(
            expectedSignature,
            "hex"
        );

        const isValidSignature =
            signatureBuffer.length === expectedBuffer.length &&
            signatureBuffer.length > 0 &&
            crypto.timingSafeEqual(
                signatureBuffer,
                expectedBuffer
            );

        if (!isValidSignature) {
            payment.status = "failed";
            payment.failureReason = "Invalid Razorpay Signature";
            await payment.save();

            return res.status(400).json({
                success: false,
                message: "Invalid Payment Signature"
            });
        }

        // 7. Fetch payment details from Razorpay
        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        // 8. Verify order, amount, currency and captured status
        if (
            razorpayPayment.order_id !== razorpay_order_id ||
            Number(razorpayPayment.amount) !==
                convertToPaise(payment.amount) ||
            razorpayPayment.currency !== "INR" ||
            razorpayPayment.status !== "captured"
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Payment Is Not Captured Or Details Do Not Match"
            });
        }

        // 9. Update payment record
        payment.razorpayPaymentId = razorpay_payment_id;
        payment.transactionId = razorpay_payment_id;
        payment.status = "paid";
        payment.paidAt = new Date();
        payment.failureReason = "";

        await payment.save();

        // 10. Update booking payment status
        await Booking.findByIdAndUpdate(payment.booking, {
            paymentMethod: "Razorpay",
            paymentStatus: "paid",
            transactionId: razorpay_payment_id,
            razorpay_order_id,
            razorpay_payment_id
        });

        // 11. Success response
        return res.status(200).json({
            success: true,
            message: "Razorpay Payment Verified Successfully",
            payment
        });

    } catch (error) {
        console.error("Razorpay Verify Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const createStripeSession = async (req, res) => {
    try {
        const { bookingId } = req.body;

        // 1. Validate Booking ID
        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Booking Id"
            });
        }

        // 2. Check Stripe Configuration
        if (!stripe) {
            return res.status(503).json({
                success: false,
                message: "Stripe Configuration Missing"
            });
        }

        // 3. Find Booking
        const booking = await Booking.findOne({
            _id: bookingId,
            user: req.userId
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking Not Found"
            });
        }

        // 4. Check Booking Status
        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled Booking Cannot Be Paid"
            });
        }

        // 5. Check Payment Status
        if (booking.paymentStatus === "paid") {
            return res.status(400).json({
                success: false,
                message: "Booking Is Already Paid"
            });
        }

        // 6. Validate Amount
        const amount = Number(booking.totalPrice);

        if (!Number.isFinite(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid Booking Amount"
            });
        }

        // 7. Check Frontend URL
        const frontendUrl = process.env.FRONTEND_URL;

        if (!frontendUrl) {
            return res.status(500).json({
                success: false,
                message: "FRONTEND_URL Is Missing In Environment"
            });
        }

        // 8. Create Payment Record
        const payment = await Payment.create({
            booking: booking._id,
            user: booking.user,
            owner: booking.owner,
            paymentMethod: "Stripe",
            paymentType: "booking",
            amount,
            currency: "INR",
            status: "pending"
        });

        try {
            // 9. Create Stripe Checkout Session
            const session = await stripe.checkout.sessions.create({
                mode: "payment",

                // payment_method_types removed
                // Stripe Dashboard default payment methods will be used

                line_items: [
                    {
                        price_data: {
                            currency: "inr",
                            product_data: {
                                name: "Car Rental Booking",
                                description: `Booking ID: ${booking._id}`
                            },
                            unit_amount: convertToPaise(amount)
                        },
                        quantity: 1
                    }
                ],

                success_url:
                    `${frontendUrl}/payment-success?session_id={CHECKOUT_SESSION_ID}`,

                cancel_url:
                    `${frontendUrl}/payment-cancel`,

                metadata: {
                    bookingId: booking._id.toString(),
                    paymentId: payment._id.toString(),
                    userId: req.userId.toString()
                }
            });

            // 10. Update Payment Record
            payment.stripeSessionId = session.id;
            payment.status = "created";

            await payment.save();

            // 11. Update Booking
            booking.paymentMethod = "Stripe";
            booking.paymentStatus = "pending";

            await booking.save();

            // 12. Send Response
            return res.status(201).json({
                success: true,
                message: "Stripe Checkout Session Created Successfully",
                sessionId: session.id,
                checkoutUrl: session.url,
                payment
            });

        } catch (gatewayError) {
            payment.status = "failed";
            payment.failureReason = gatewayError.message;

            await payment.save();

            throw gatewayError;
        }

    } catch (error) {
        console.log("Stripe Session Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// Common Stripe Payment Update Function
const updateStripePayment = async (session, status) => {
    try {
        const paymentId = session.metadata?.paymentId;
        const bookingId = session.metadata?.bookingId;

        if (!paymentId || !bookingId) {
            console.log("Stripe metadata missing");
            return;
        }

        const payment = await Payment.findOne({
            _id: paymentId,
            booking: bookingId
        });

        if (!payment) {
            console.log("Stripe payment record not found");
            return;
        }

        // Already paid payment cannot be overwritten
        if (payment.status === "paid") {
            return;
        }

        payment.status = status;

        payment.stripeSessionId = session.id;

        payment.stripePaymentIntentId =
            session.payment_intent?.toString() || "";

        if (status === "paid") {
            payment.transactionId =
                session.payment_intent?.toString() || session.id;

            payment.paidAt = new Date();
            payment.failureReason = "";

            await Booking.findByIdAndUpdate(bookingId, {
                paymentMethod: "Stripe",
                paymentStatus: "paid",
                transactionId: payment.transactionId,
                stripe_session_id: session.id
            });

        } else if (status === "failed") {
            payment.failureReason = "Stripe Payment Failed";

        } else if (status === "cancelled") {
            payment.failureReason =
                "Stripe Checkout Session Expired";
        }

        await payment.save();

    } catch (error) {
        console.log("Update Stripe Payment Error:", error);
        throw error;
    }
};


// Stripe Webhook
export const stripeWebhook = async (req, res) => {
    try {
        if (!stripe) {
            return res.status(503).send(
                "Stripe Configuration Missing"
            );
        }

        const signature = req.headers["stripe-signature"];
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

        if (!signature || !webhookSecret) {
            return res.status(400).send(
                "Stripe Webhook Configuration Missing"
            );
        }

        // Verify Stripe Webhook Signature
        const event = stripe.webhooks.constructEvent(
            req.body,
            signature,
            webhookSecret
        );

        switch (event.type) {

            case "checkout.session.completed": {
                const session = event.data.object;

                if (session.payment_status === "paid") {
                    await updateStripePayment(session, "paid");
                }

                break;
            }

            case "checkout.session.async_payment_succeeded": {
                await updateStripePayment(
                    event.data.object,
                    "paid"
                );

                break;
            }

            case "checkout.session.async_payment_failed": {
                await updateStripePayment(
                    event.data.object,
                    "failed"
                );

                break;
            }

            case "checkout.session.expired": {
                await updateStripePayment(
                    event.data.object,
                    "cancelled"
                );

                break;
            }

            default:
                console.log(
                    "Unhandled Stripe Event:",
                    event.type
                );
        }

        return res.status(200).json({
            received: true
        });

    } catch (error) {
        console.log("Stripe Webhook Error:", error.message);

        return res.status(400).send(
            `Webhook Error: ${error.message}`
        );
    }
};


// 6. View My Payments
export const getMyPayments = async (req, res) => {
    try {
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
        const skip = (page - 1) * limit;

        const [payments, total] = await Promise.all([
            Payment.find({ user: req.userId })
                .populate("booking", "pickupDate returnDate totalDays totalPrice status")
                .populate("owner", "name email")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Payment.countDocuments({ user: req.userId })
        ]);

        return res.status(200).json({
            success: true,
            message: "Payment History Fetched Successfully",
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            payments
        });

    } catch (error) {
        console.log("Payment History Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// 7. View Single Payment Details
export const getPaymentDetails = async (req, res) => {
    try {
        const { paymentId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(paymentId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Payment Id"
            });
        }

        const payment = await Payment.findOne({
            _id: paymentId,
            user: req.userId
        })
            .populate("booking")
            .populate("owner", "name email mobileNumber");

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment Not Found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Payment Details Fetched Successfully",
            payment
        });

    } catch (error) {
        console.log("Payment Details Error:", error);
        console.log("Payment ID:", paymentId);
console.log("Request User ID:", req.userId);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};