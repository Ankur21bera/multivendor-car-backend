import bcrypt from "bcrypt";
import streamifier from "streamifier";
import { v2 as cloudinary } from "cloudinary";
import Vendor from "../models/Vendor.js";
import crypto from "crypto";
import { sendOtpEmail } from "../config/nodemailer.js";
import jwt from "jsonwebtoken";
import Car from "../models/Car.js";
import mongoose from "mongoose";
import carAvailability from "../models/carAvailability.js";
import Notification from "../models/notification.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";

const uploadImage = async (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "Bike-Rental/Vendors" },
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

export const registerVendor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      gender,
      mobile,
      address,
      businessName,
      businessEmail,
      businessMobile,
      businessAddress,
      businessDescription,
    } = req.body;
    if (
      !name ||
      !email ||
      !password ||
      !gender ||
      !mobile ||
      !address ||
      !businessName ||
      !businessEmail ||
      !businessMobile ||
      !businessAddress ||
      !businessDescription
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Please Fill All Required Fields" });
    }
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Business Logo Is Required" });
    }
    let parsedAddress;
    let parsedBusinessAddress;
    try {
      parsedAddress =
        typeof address === "string" ? JSON.parse(address) : address;
      parsedBusinessAddress =
        typeof businessAddress === "string"
          ? JSON.parse(businessAddress)
          : businessAddress;
    } catch (error) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Address Format" });
    }
    const addressFields = ["street", "city", "district", "state", "pincode"];
    const isAddressValid = (value) => {
      return (
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        addressFields.every(
          (field) => typeof value[field] === "string" && value[field].trim(),
        )
      );
    };
    if (
      !isAddressValid(parsedAddress) ||
      !isAddressValid(parsedBusinessAddress)
    ) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Please Enter Complete Business Address And Personal Address",
        });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || !emailRegex.test(businessEmail)) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Valid Email Address" });
    }
    if (!["Male", "Female", "Other"].includes(gender)) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Valid Gender" });
    }
    if (!/^[6-9]\d{9}$/.test(mobile) || !/^[6-9]\d{9}$/.test(businessMobile)) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Valid Mobile Number" });
    }
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res
        .status(400)
        .json({
          success: false,
          message:
            "Password Must Contain 8 Characters, Uppercase, Lowercase, Number And Special Character",
        });
    }
    const existingVendor = await Vendor.findOne({
      email: email.toLowerCase().trim(),
    });
    if (existingVendor) {
      return res
        .status(409)
        .json({ success: false, message: "This Vendor Is Already Exist" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const uploadedLogo = await uploadImage(req.file);
    const vendor = await Vendor.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      gender,
      mobile,
      address: parsedAddress,
      businessName: businessName.trim(),
      businessEmail: businessEmail.toLowerCase().trim(),
      businessMobile,
      businessAddress: parsedBusinessAddress,
      businessDescription: businessDescription.trim(),
      businessLogo: uploadedLogo.secure_url,
      businessLogoPublicId: uploadedLogo.public_id,
      verificationStatus: "Pending",
      isBlocked: false,
    });
    return res.status(200).json({
      success: true,
      message: "Vendor Registered Successfully. Please Wait For Admin Approval",
      vendor: {
        _id: vendor._id,
        name: vendor.name,
        email: vendor.email,
        mobile: vendor.mobile,
        businessName: vendor.businessName,
        businessEmail: vendor.businessEmail,
        businessMobile: vendor.businessMobile,
        businessLogo: vendor.businessLogo,
        verificationStatus: vendor.verificationStatus,
        isBlocked: vendor.isBlocked,
        role: vendor.role,
        createdAt: vendor.createdAt,
      },
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const loginVendor = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Email And Password" });
    }
    const vendor = await Vendor.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");
    if (!vendor) {
      return res
        .status(404)
        .json({ success: false, message: "Invalid Email And Password" });
    }
    if (vendor.verificationStatus === "Pending") {
      return res
        .status(403)
        .json({
          success: false,
          message: "Your Account Is Waiting For Admin Approval",
        });
    }
    if (vendor.verificationStatus === "Rejected") {
      return res
        .status(403)
        .json({ success: false, message: "Your Account Is Rejected By Admin" });
    }
    if (vendor.isBlocked) {
      return res
        .status(403)
        .json({ success: false, message: "Your Account Is Block By Admin" });
    }
    if (vendor.verificationStatus !== "Approved") {
      return res
        .status(403)
        .json({ success: false, message: "Your Accont Is Not Approved" });
    }
    const isPasswordMatch = await bcrypt.compare(password, vendor.password);
    if (!isPasswordMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Your Password Is Incorrect" });
    }
    const token = jwt.sign({ vendorId: vendor._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    return res.status(200).json({
      success: true,
      message: "Vendor Login Successfully",
      token,
      vendor: {
        _id: vendor._id,
        name: vendor.name,
        email: vendor.email,
        mobile: vendor.mobile,
        businessName: vendor.businessName,
        businessLogo: vendor.businessLogo,
        verificationStatus: vendor.verificationStatus,
        role: vendor.role,
      },
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex");

export const forgotVendorPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Email Address" });
    }
    const vendor = await Vendor.findOne({ email: email.toLowerCase().trim() });
    if (!vendor) {
      return res
        .status(404)
        .json({ success: false, message: "Vendor Not Found" });
    }
    if (vendor.isBlocked) {
      return res
        .status(403)
        .json({ success: false, message: "Your Account Has Been Blocked" });
    }
    const otp = crypto.randomInt(100000, 1000000).toString();
    vendor.resetOtp = hashOtp(otp);
    vendor.resetOtpExpires = new Date(Date.now() + 60 * 1000);
    vendor.resetOtpVerified = false;
    await vendor.save();
    await sendOtpEmail(vendor.email, otp);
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

export const resendVendorOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Email Address" });
    }
    const vendor = await Vendor.findOne({
      email: email.toLowerCase().trim(),
    }).select("+resetOtp +resetOtpExpires +resetOtpVerified");
    if (!vendor) {
      return res
        .status(404)
        .json({ success: false, message: "Vendor Not Found" });
    }
    if (vendor.isBlocked) {
      return res
        .status(403)
        .json({ success: false, message: "Your Account Has Been Blocked" });
    }
    if (vendor.resetOtpVerified) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Otp Already Verified Please Reset Password",
        });
    }
    const otp = crypto.randomInt(100000, 1000000).toString();
    vendor.resetOtp = hashOtp(otp);
    vendor.resetOtpExpires = new Date(Date.now() + 60 * 1000);
    vendor.resetOtpVerified = false;
    await vendor.save();
    await sendOtpEmail(vendor.email, otp);
    return res
      .status(200)
      .json({ success: true, message: "New Otp Sent Successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const verifyVendorOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res
        .status(400)
        .json({ success: false, message: "Please Enter Email And Otp." });
    }
    const vendor = await Vendor.findOne({
      email: email.toLowerCase().trim(),
    }).select("+resetOtp +resetOtpExpires +resetOtpVerified");
    if (!vendor) {
      return res
        .status(404)
        .json({ success: false, message: "Vendor Not Found" });
    }
    if (!vendor.resetOtp) {
      return res
        .status(400)
        .json({ success: false, message: "Please Request Otp First." });
    }
    if (vendor.resetOtpVerified) {
      return res
        .status(400)
        .json({ success: false, message: "Otp Already Verified" });
    }
    if (
      !vendor.resetOtpExpires ||
      vendor.resetOtpExpires.getTime() < Date.now()
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Otp Expired Please Resend Otp" });
    }
    if (vendor.resetOtp !== hashOtp(otp.toString())) {
      return res.status(400).json({ success: false, message: "Invalid Otp" });
    }
    vendor.resetOtpVerified = true;
    await vendor.save();
    return res
      .status(200)
      .json({ success: true, message: "Otp Verified Successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const resetVendorPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;

    // 1. Validate fields
    if (!email || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Please Provide All Details",
      });
    }

    // 2. Check password match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords Do Not Match",
      });
    }

    // 3. Validate password
    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password Must Be At Least 8 Characters",
      });
    }

    // 4. Find vendor
    const vendor = await Vendor.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password +resetOtp +resetOtpExpires +resetOtpVerified");
    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor Not Found",
      });
    }

    // 5. Check blocked account
    if (vendor.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your Account Has Been Blocked",
      });
    }
    if (!vendor.resetOtpVerified) {
      return res.status(400).json({
        success: false,
        message: "Please Verify OTP First",
      });
    }
    if (
      !vendor.resetOtpExpires ||
      vendor.resetOtpExpires.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP Expired. Please Request New OTP",
      });
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    vendor.password = hashedPassword;
    vendor.resetOtp = undefined;
    vendor.resetOtpExpires = undefined;
    vendor.resetOtpVerified = true;
    await vendor.save();
    return res.status(200).json({
      success: true,
      message: "Vendor Password Reset Successfully",
    });
  } catch (error) {
    console.log("Vendor Reset Password Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.vendorId).select(
      "-password -resetOtp -resetOtpExpires -resetOtpVerified",
    );
    if (!vendor) {
      return res
        .status(404)
        .json({ success: false, message: "Vendor Not Found" });
    }
    return res
      .status(200)
      .json({ success: true, message: "Profile Fetched Successfully", vendor });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const updateVendorProfile = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.vendorId);
    if (!vendor) {
      return res
        .status(404)
        .json({ success: false, message: "Vendor Not Found" });
    }
    const { name, gender, mobile } = req.body;
    if (name !== undefined) vendor.name = name;
    if (gender !== undefined) vendor.gender = gender;
    if (mobile !== undefined) vendor.mobile = mobile;
    const parseObject = (value) => {
      if (typeof value === "string") {
        return JSON.parse(value);
      }
      return value;
    };
    if (req.body.address !== undefined) {
      const address = parseObject(req.body.address);
      if (address && typeof address === "object") {
        const allowedAddressFields = [
          "street",
          "city",
          "district",
          "state",
          "pincode",
        ];
        allowedAddressFields.forEach((field) => {
          if (address[field] !== undefined) {
            vendor.address[field] = address[field];
          }
        });
      }
    }
    const { businessName, businessMobile, businessDescription } = req.body;
    if (businessName !== undefined) {
      vendor.businessName = businessName;
    }
    if (businessMobile !== undefined) {
      vendor.businessMobile = businessMobile;
    }
    if (businessDescription !== undefined) {
      vendor.businessDescription = businessDescription;
    }
    if (req.body.businessAddress !== undefined) {
      const businessAddress = parseObject(req.body.businessAddress);
      if (businessAddress && typeof businessAddress === "object") {
        const allowedAddressFields = [
          "street",
          "city",
          "district",
          "state",
          "pincode",
        ];
        allowedAddressFields.forEach((field) => {
          if (businessAddress[field] !== undefined) {
            vendor.businessAddress[field] = businessAddress[field];
          }
        });
      }
    }
    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          { folder: "vendor-business-logos", resource_type: "image" },
          (error, result) => {
            if (error) {
              reject(error);
            } else {
              resolve(result);
            }
          },
        );
        streamifier.createReadStream(req.file.buffer).pipe(uploadStream);
      });
      if (vendor.businessLogoPublicId) {
        await cloudinary.uploader.destroy(vendor.businessLogoPublicId);
      }
      vendor.businessLogo = uploadResult.secure_url;
      vendor.businessLogoPublicId = uploadResult.public_id;
    }
    await vendor.save();
    const updatedVendor = vendor.toObject();
    delete updatedVendor.password;
    delete updatedVendor.resetOtp;
    delete updatedVendor.resetOtpExpires;
    delete updatedVendor.resetOtpVerified;
    return res
      .status(200)
      .json({
        success: true,
        message: "Vendor Profile Update Successfully",
        vendor: updatedVendor,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

const uploadCarImage = async (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder: "vendor-cars", resource_type: "image" },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      },
    );
    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

const parseFeatures = (features) => {
  if (!features) return [];
  if (Array.isArray(features)) {
    return features;
  }
  try {
    const parsed = JSON.parse(features);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (error) {}
  return features
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export const addCar = async (req, res) => {
  try {
    const {
      brand,
      model,
      year,
      category,
      seating_capacity,
      fuel_type,
      transmission,
      pricePerDay,
      location,
      addressLine1,
      addressLine2,
      pincode,
      description,
      features,
      mileage,
      color,
    } = req.body;
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Please Upload Car Image" });
    }
    const imageUpload = await uploadCarImage(req.file.buffer);
    const car = await Car.create({
      owner: req.vendorId,
      brand,
      model,
      image: imageUpload.secure_url,
      year,
      category,
      seating_capacity,
      fuel_type,
      transmission,
      pricePerDay,
      location,
      addressLine1,
      addressLine2,
      pincode,
      description,
      features: parseFeatures(features),
      mileage,
      color,
    });
    return res
      .status(200)
      .json({ success: true, message: "Car Added Successfully", car });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewVendorCars = async (req, res) => {
  try {
    const cars = await Car.find({ owner: req.vendorId }).sort({
      createdAt: -1,
    });
    return res
      .status(200)
      .json({ success: true, message: "Car Fetched Successfully", cars });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewCarDetails = async (req, res) => {
  try {
    const { carId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Car Id" });
    }
    const car = await Car.findOne({ _id: carId, owner: req.vendorId });
    if (!car) {
      return res.status(404).json({ success: false, message: "Car Not Found" });
    }
    return res
      .status(200)
      .json({
        success: true,
        message: "Car Details Fetched Successfully",
        car,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const deleteCar = async (req, res) => {
  try {
    const { carId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Car Id" });
    }
    const car = await Car.findOne({ _id: carId, owner: req.vendorId });
    if (!car) {
      return res.status(404).json({ success: false, message: "Car Not Found" });
    }
    await Car.findByIdAndDelete(carId);
    return res
      .status(200)
      .json({ success: true, message: "Car Delete Successfully" });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const updateCar = async (req, res) => {
  try {
    const { carId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Car ID",
      });
    }

    const car = await Car.findOne({
      _id: carId,
      owner: req.vendorId,
    });

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car Not Found",
      });
    }

    const allowedFields = [
      "brand",
      "model",
      "year",
      "category",
      "seating_capacity",
      "fuel_type",
      "transmission",
      "pricePerDay",
      "location",
      "addressLine1",
      "addressLine2",
      "pincode",
      "description",
      "mileage",
      "color",
      "isAvailable",
      "isFeatured",
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        car[field] = req.body[field];
      }
    });
    if (req.body.features !== undefined) {
      car.features = parseFeatures(req.body.features);
    }
    if (req.file) {
      const imageUpload = await uploadCarImage(req.file.buffer);
      car.image = imageUpload.secure_url;
    }
    await car.save();
    return res.status(200).json({
      success: true,
      message: "Car Updated Successfully",
      car,
    });
  } catch (error) {
    console.log("Update Car Error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateCarAvailability = async (req, res) => {
  try {
    const { carId } = req.params;
    const { isAvailable } = req.body;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Car Id" });
    }
    if (typeof isAvailable !== "boolean") {
      return res
        .status(400)
        .json({
          success: false,
          message: "isAvailable Must Be True And False",
        });
    }
    const car = await Car.findOne({ _id: carId, owner: req.vendorId });
    if (!car) {
      return res.status(404).json({ success: false, message: "Car Not Found" });
    }
    car.isAvailable = isAvailable;
    await car.save();
    return res.status(200).json({
      success: true,
      message: isAvailable ? "Car Is Now Available" : "Car Is Now Unavailable",
      car: {
        id: car._id,
        brand: car.brand,
        model: car.model,
        isAvailable: car.isAvailable,
      },
    });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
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
  const difference = returnDate.getTime() - pickupDate.getTime();
  return difference / (1000 * 60 * 60 * 24);
};

export const addCarUnavailableDates = async (req, res) => {
  try {
    const { carId, type, startDate, endDate, reason } = req.body;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID",
      });
    }
    if (!["Blocked", "Maintenance"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be Blocked or Maintenance",
      });
    }
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    if (!start || !end) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid dates in YYYY-MM-DD format",
      });
    }
    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }
    const car = await Car.findOne({ _id: carId, owner: req.vendorId });
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found or you do not own this car",
      });
    }
    const existingEntry = await carAvailability.findOne({
      carId,
      startDate: { $lt: end },
      endDate: { $gt: start },
    });
    if (existingEntry) {
      return res.status(409).json({
        success: false,
        message: `These dates already have a ${existingEntry.type} entry`,
        existingEntry,
      });
    }
    const availability = await carAvailability.create({
      carId,
      vendorId: req.vendorId,
      type,
      startDate: start,
      endDate: end,
      reason: reason || "",
    });
    return res.status(201).json({
      success: true,
      message: `${type} dates added successfully`,
      availability,
    });
  } catch (error) {
    console.error("Add unavailable dates error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const viewCarAvailabilityCalendar = async (req, res) => {
  try {
    const { carId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID",
      });
    }
    const car = await Car.findOne({ _id: carId, owner: req.vendorId }).select(
      "brand model image year isAvailable",
    );
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }
    const calendar = await carAvailability
      .find({ carId, vendorId: req.vendorId })
      .sort({ startDate: 1 });
    return res.status(200).json({
      success: true,
      message: "Car availability calendar fetched successfully",
      car,
      totalEntries: calendar.length,
      calendar,
    });
  } catch (error) {
    console.error("View availability calendar error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const deleteCarUnavailableDates = async (req, res) => {
  try {
    const { availabilityId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(availabilityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid availability ID",
      });
    }
    const availability = await carAvailability.findOneAndDelete({
      _id: availabilityId,
      vendorId: req.vendorId,
    });
    if (!availability) {
      return res.status(404).json({
        success: false,
        message: "Availability entry not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Unavailable dates removed successfully",
      availability,
    });
  } catch (error) {
    console.error("Delete unavailable dates error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const checkCarAvailability = async (req, res) => {
  try {
    const { carId } = req.params;
    const { pickupDate, returnDate } = req.query;
    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid car ID",
      });
    }
    const pickup = parseDate(pickupDate);
    const returnDateValue = parseDate(returnDate);
    if (!pickup || !returnDateValue) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide pickupDate and returnDate in YYYY-MM-DD format",
      });
    }
    if (returnDateValue <= pickup) {
      return res.status(400).json({
        success: false,
        message: "Return date must be after pickup date",
      });
    }
   const car = await Car.findById(carId).select("brand model image year pricePerDay location isAvailable isBlocked owner");
    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car not found",
      });
    }
    const vendor = await Vendor.findOne({
      _id: car.owner,
      verificationStatus: "Approved",
      isBlocked: false,
    }).select("_id");
    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "This car is currently not available",
      });
    }
    const totalDays = calculateDays(pickup, returnDateValue);
    if (!car.isAvailable) {
      return res.status(200).json({
        success: true,
        available: false,
        message: "This car is currently marked unavailable by the vendor",
        car,
      });
    }
    const unavailableEntry = await carAvailability.findOne({
      carId,
      startDate: { $lt: returnDateValue },
      endDate: { $gt: pickup },
    });

    if (unavailableEntry) {
      return res.status(200).json({
        success: true,
        available: false,
        message: `Car is unavailable because of ${unavailableEntry.type.toLowerCase()} dates`,
        unavailableReason: unavailableEntry.type,
        unavailableDates: {
          startDate: unavailableEntry.startDate,
          endDate: unavailableEntry.endDate,
        },
        car,
      });
    }
    const baseAmount = totalDays * car.pricePerDay;
    return res.status(200).json({
      success: true,
      available: true,
      message: "Car is available for the selected dates",
      bookingDetails: {
        carId: car._id,
        pickupDate: pickupDate,
        returnDate: returnDate,
        totalDays,
        pricePerDay: car.pricePerDay,
        baseAmount,
      },
      car,
    });
  } catch (error) {
    console.error("Check car availability error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

export const viewVendorNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.vendorId,
      recipientModel: "Vendor",
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalNotifications: notifications.length,
      notifications,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getVendorUnreadNotificationCount = async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      recipient: req.vendorId,
      recipientModel: "Vendor",
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      message: "Unread Notification Count Fetched Successfully",
      unreadCount,
    });
  } catch (error) {
    console.log("Unread Notification Count Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const markVendorNotificationAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;

    // Step 1: Validate Notification ID
    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Notification ID",
      });
    }

    // Step 2: Find and update notification
    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        recipient: req.vendorId,
        recipientModel: "Vendor",
      },
      {
        isRead: true,
        readAt: new Date(),
      },
      {
        new: true,
      },
    );

    // Step 3: Check notification exists
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification Marked As Read Successfully",
      notification,
    });
  } catch (error) {
    console.log("Mark Notification As Read Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const markAllVendorNotificationsAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      {
        recipient: req.vendorId,
        recipientModel: "Vendor",
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
    );

    return res.status(200).json({
      success: true,
      message: "All Notifications Marked As Read Successfully",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.log("Mark All Notifications As Read Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const deleteVendorNotification = async (req, res) => {
  try {
    const { notificationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(notificationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Notification ID",
      });
    }

    const notification = await Notification.findOneAndDelete({
      _id: notificationId,
      recipient: req.vendorId,
      recipientModel: "Vendor",
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification Not Found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification Deleted Successfully",
    });
  } catch (error) {
    console.log("Delete Vendor Notification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

// 6. Delete All Vendor Notifications
export const deleteAllVendorNotifications = async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      recipient: req.vendorId,
      recipientModel: "Vendor",
    });

    return res.status(200).json({
      success: true,
      message: "All Notifications Deleted Successfully",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.log("Delete All Vendor Notifications Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewAllVendorBookings = async (req, res) => {
  try {
    const allBookings = await Booking.find({}); 
   const bookings = await Booking.find({ owner: req.vendorId })
      .populate("car")
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .sort({ createdAt: -1 });

    console.log("Vendor bookings found:", bookings.length);

    return res.status(200).json({
      success: true,
      totalBookings: bookings.length,
      message: "All Bookings Fetched Successfully",
      bookings,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewVendorBookingDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Booking Id" });
    }
    const booking = await Booking.findOne({
      _id: bookingId,
      owner: req.vendorId,
    })
      .populate("car")
      .populate("user", "-password -resetOtp -resetOtpExpires");
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking Not Found" });
    }
    return res
      .status(200)
      .json({
        success: true,
        message: "Booking Details Fetched Successfully",
        booking,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewPendingBookingRequests = async (req, res) => {
  try {
    const bookings = await Booking.find({
      owner: req.vendorId,
      status: "pending",
    })
      .populate("car")
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .sort({ createdAt: -1 });
    return res
      .status(200)
      .json({
        success: true,
        totalPendingRequests: bookings.length,
        message: "Pending Booking Requests Fetched Successfully",
        bookings,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const confirmVendorBookings = async (req, res) => {
  try {
    const { bookingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Booking Id" });
    }
    const booking = await Booking.findOne({
      _id: bookingId,
      owner: req.vendorId,
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking Not Found" });
    }
    if (booking.status !== "pending") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only Pending Bookings Can Be Confirmed",
        });
    }
    booking.status = "confirmed";
    await booking.save();
    return res
      .status(200)
      .json({
        success: true,
        message: "Booking Confirmed Successfully",
        booking,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const rejectVendorBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Booking Id" });
    }
    if (!reason || !reason.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Please Provide Rejection Reason" });
    }
    const booking = await Booking.findOne({
      _id: bookingId,
      owner: req.vendorId,
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking Not Found" });
    }
    if (booking.status !== "pending") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only Pending Bookings Can Be Rejected",
        });
    }
    booking.status = "cancelled";
    booking.cancelledBy = "owner";
    booking.cancellationReason = reason.trim();
    booking.cancelledAt = new Date();
    await booking.save();
    return res
      .status(200)
      .json({
        success: true,
        message: "Booking Rejected Successfully",
        booking,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewActiveVendorBookings = async (req, res) => {
  try {
    const currentDate = new Date();
    const bookings = await Booking.find({
      owner: req.vendorId,
      status: "confirmed",
      pickupDate: { $lte: currentDate },
      returnDate: { $gt: currentDate },
    })
      .populate("car")
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .sort({ pickupDate: 1 });
    return res.status(200).json({
      success: true,
      totalActiveBookings: bookings.length,
      message: "Active Bookings Fetched Successfully",
      bookings,
    });
  } catch (error) {
    console.log("Active Vendor Bookings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewCompletedVendorBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      owner: req.vendorId,
      status: "completed",
    })
      .populate("car")
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .sort({ completedAt: -1 });
    return res.status(200).json({
      success: true,
      totalCompletedBookings: bookings.length,
      message: "Completed Bookings Fetched Successfully",
      bookings,
    });
  } catch (error) {
    console.log("Completed Vendor Bookings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const cancelVendorBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res
        .status(400)
        .json({ success: false, message: "Booking Id Not Found" });
    }
    if (!reason || !reason.trim()) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Please Provide Cancellation Reason",
        });
    }
    const booking = await Booking.findOne({
      _id: bookingId,
      owner: req.vendorId,
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking Not Found" });
    }
    if (booking.status !== "confirmed") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only Confirm Bookings Can Be Cancelled",
        });
    }
    booking.status = "cancelled";
    booking.cancelledBy = "owner";
    booking.cancellationReason = reason.trim();
    booking.cancelledAt = new Date();
    await booking.save();
    return res
      .status(200)
      .json({
        success: true,
        message: "Booking Cancelled Successfully",
        booking,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const completeVendorBookings = async (req, res) => {
  try {
    const { bookingId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Booking Id" });
    }
    const booking = await Booking.findOne({
      _id: bookingId,
      owner: req.vendorId,
    });
    if (!booking) {
      return res
        .status(404)
        .json({ success: false, message: "Booking Not Found" });
    }
    if (booking.status !== "confirmed") {
      return res
        .status(400)
        .json({
          success: false,
          message: "Only Confirmed Bookings Can Be Completed",
        });
    }
    if (booking.returnDate > new Date()) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Booking Cannot Be Completed Before Return Date",
        });
    }
    booking.status = "completed";
    booking.completedAt = new Date();
    await booking.save();
    return res
      .status(200)
      .json({
        success: true,
        message: "Booking Completed Successfully",
        booking,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewVendorBookingHistory = async (req, res) => {
  try {
    const bookings = await Booking.find({
      owner: req.vendorId,
      status: { $in: ["completed", "cancelled"] },
    })
      .populate("car")
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .sort({ updatedAt: -1 });
    return res.status(200).json({
      success: true,
      totalHistoryBookings: bookings.length,
      message: "Booking History Fetched Successfully",
      bookings,
    });
  } catch (error) {
    console.log("Vendor Booking History Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewAllVendorPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ owner: req.vendorId })
      .populate({ path: "booking", populate: { path: "car" } })
      .populate("user", "name email mobile")
      .sort({ createdAt: -1 });
    return res
      .status(200)
      .json({
        success: true,
        totalPayments: payments.length,
        message: "All Payment Fetched Successfully",
        payments,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewvendorPaymentDetails = async (req, res) => {
  try {
    const { paymentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Booking Id" });
    }
    const payment = await Payment.findOne({
      _id: paymentId,
      owner: req.vendorId,
    })
      .populate({ path: "booking", populate: { path: "car" } })
      .populate("user", "name email mobile");
    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment Not Found" });
    }
    return res
      .status(200)
      .json({
        success: true,
        message: "Payment Details Fetched Successfully",
        payment,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewPendingCODPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      owner: req.vendorId,
      paymentMethod: "COD",
      paymentType: "booking",
      status: "pending",
    })
      .populate({ path: "booking", populate: { path: "car" } })
      .populate("user", "name email mobile")
      .sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      totalPendingCODPayments: payments.length,
      message: "Pending COD Payments Fetched Successfully",
      payments,
    });
  } catch (error) {
    console.log("Pending COD Payments Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const confirmCODPaymentReceived = async (req, res) => {
  try {
    const { paymentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Payment Id",
      });
    }
    const payment = await Payment.findOne({
      _id: paymentId,
      owner: req.vendorId,
    });
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment Not Found",
      });
    }
    if (payment.paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Only COD Payments Can Be Confirmed Manually",
      });
    }
    if (payment.paymentType !== "booking") {
      return res.status(400).json({
        success: false,
        message: "This Is Not A Booking Payment",
      });
    }
    if (payment.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only Pending COD Payments Can Be Confirmed",
      });
    }
    const booking = await Booking.findOne({
      _id: payment.booking,
      owner: req.vendorId,
    });
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Related Booking Not Found",
      });
    }
    if (booking.paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Booking Payment Method Is Not COD",
      });
    }
    if (!["confirmed", "completed"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message:
          "COD Can Be Confirmed Only For Confirmed Or Completed Bookings",
      });
    }
    if (booking.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled Booking Payment Cannot Be Confirmed",
      });
    }
    payment.status = "paid";
    payment.paidAt = new Date();
    payment.transactionId = payment.transactionId || `COD-${payment._id}`;
    await payment.save();
    booking.paymentStatus = "paid";
    booking.transactionId = payment.transactionId;
    await booking.save();
    return res.status(200).json({
      success: true,
      message: "COD Payment Received Successfully",
      payment,
      booking,
    });
  } catch (error) {
    console.log("Confirm COD Payment Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const getVendorPaymentSummary = async (req, res) => {
  try {
    const summary = await Payment.aggregate([
      {
        $match: {
          owner: new mongoose.Types.ObjectId(req.vendorId),
        },
      },
      {
        $group: {
          _id: {
            paymentMethod: "$paymentMethod",
            paymentType: "$paymentType",
            status: "$status",
          },
          totalPayments: {
            $sum: 1,
          },
          totalAmount: {
            $sum: "$amount",
          },
        },
      },
      {
        $sort: {
          "_id.paymentMethod": 1,
          "_id.paymentType": 1,
          "_id.status": 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      message: "Payment Summary Fetched Successfully",
      summary,
    });
  } catch (error) {
    console.log("Vendor Payment Summary Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewVendorPaidPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      owner: req.vendorId,
      status: "paid",
    })
      .populate({
        path: "booking",
        populate: {
          path: "car",
        },
      })
      .populate("user", "name email mobile")
      .sort({ paidAt: -1 });

    const totalCollected = payments.reduce(
      (total, payment) => total + payment.amount,
      0,
    );

    return res.status(200).json({
      success: true,
      totalPaidPayments: payments.length,
      totalCollected,
      message: "Successful Payments Fetched Successfully",
      payments,
    });
  } catch (error) {
    console.log("Vendor Paid Payments Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const viewAllVendorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ owner: req.vendorId })
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .populate("car")
      .populate("booking")
      .sort({ createdAt: -1 });
    return res
      .status(200)
      .json({
        success: true,
        totalReviews: reviews.length,
        message: "Vendor Review Fetched Successfully",
        reviews,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewVendorReviewDetails = async (req, res) => {
  try {
    const { reviewId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid Review Id" });
    }
    const review = await Review.findOne({ _id: reviewId, owner: req.vendorId })
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .populate("car")
      .populate("booking");
    if (!review) {
      return res
        .status(404)
        .json({ success: false, message: "Review Not Found" });
    }
    return res
      .status(200)
      .json({
        success: true,
        message: "Vendor Details Review Fetched Successfully",
        review,
      });
  } catch (error) {
    console.log(error);
    return res
      .status(500)
      .json({ success: false, message: "Something Went Wrong" });
  }
};

export const viewVendorCarReviews = async (req, res) => {
  try {
    const { carId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(carId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Car Id",
      });
    }
    const car = await Car.findOne({
      _id: carId,
      owner: req.vendorId,
    });

    if (!car) {
      return res.status(404).json({
        success: false,
        message: "Car Not Found",
      });
    }

    const reviews = await Review.find({ owner: req.vendorId, car: carId })
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .populate("booking")
      .sort({ createdAt: -1 });
    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((total, review) => total + review.rating, 0) /
              totalReviews
            ).toFixed(1),
          )
        : 0;
    return res.status(200).json({
      success: true,
      car,
      totalReviews,
      averageRating,
      message: "Car Reviews Fetched Successfully",
      reviews,
    });
  } catch (error) {
    console.log("Vendor Car Reviews Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const getVendorRatingSummary = async (req, res) => {
  try {
    const summary = await Review.aggregate([
      {
        $match: {
          owner: new mongoose.Types.ObjectId(req.vendorId),
        },
      },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
      {
        $project: {
          _id: 0,
          totalReviews: 1,
          averageRating: {
            $round: ["$averageRating", 1],
          },
        },
      },
    ]);
    const result =
      summary.length > 0
        ? summary[0]
        : {
            totalReviews: 0,
            averageRating: 0,
          };
    return res.status(200).json({
      success: true,
      message: "Vendor Rating Summary Fetched Successfully",
      summary: result,
    });
  } catch (error) {
    console.log("Vendor Rating Summary Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const getVendorRatingBreakdown = async (req, res) => {
  try {
    const breakdown = await Review.aggregate([
      {
        $match: {
          owner: new mongoose.Types.ObjectId(req.vendorId),
        },
      },
      {
        $group: {
          _id: "$rating",
          totalReviews: { $sum: 1 },
        },
      },
      {
        $sort: {
          _id: -1,
        },
      },
    ]);

    const ratingBreakdown = [5, 4, 3, 2, 1].map((rating) => {
      const found = breakdown.find((item) => item._id === rating);

      return {
        rating,
        totalReviews: found ? found.totalReviews : 0,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Rating Breakdown Fetched Successfully",
      ratingBreakdown,
    });
  } catch (error) {
    console.log("Vendor Rating Breakdown Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};
export const viewLatestVendorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ owner: req.vendorId })
      .populate("user", "-password -resetOtp -resetOtpExpires")
      .populate("car")
      .sort({ createdAt: -1 })
      .limit(5);
    return res.status(200).json({
      success: true,
      totalReviews: reviews.length,
      message: "Latest Reviews Fetched Successfully",
      reviews,
    });
  } catch (error) {
    console.log("Latest Vendor Reviews Error:", error);
    return res.status(500).json({
      success: false,
      message: "Something Went Wrong",
    });
  }
};

export const getVendorDashboard = async (req, res) => {
  try {
    const vendorId = req.vendorId;
    const now = new Date();
    const [
      totalCars,
      availableCars,
      totalBookings,
      pendingBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      upcomingBookings,
    ] = await Promise.all([
      Car.countDocuments({ owner: vendorId }),
      Car.countDocuments({
    owner: vendorId,
    isAvailable: true,
    isBlocked: false
}),
      Booking.countDocuments({ owner: vendorId }),
      Booking.countDocuments({
        owner: vendorId,
        status: "pending",
      }),
      Booking.countDocuments({
        owner: vendorId,
        status: "confirmed",
        pickupDate: { $lte: now },
        returnDate: { $gt: now },
      }),
      Booking.countDocuments({
        owner: vendorId,
        status: "completed",
      }),

      Booking.countDocuments({
        owner: vendorId,
        status: "cancelled",
      }),

      Booking.countDocuments({
        owner: vendorId,
        status: "confirmed",
        pickupDate: { $gt: now },
      }),
    ]);
    const [bookingEarnings, securityDepositEarnings, refundAmount, pendingCOD] =
      await Promise.all([
        Payment.aggregate([
          {
            $match: {
              owner: new mongoose.Types.ObjectId(vendorId),
              paymentType: "booking",
              status: "paid",
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]),

        Payment.aggregate([
          {
            $match: {
              owner: new mongoose.Types.ObjectId(vendorId),
              paymentType: "security_deposit",
              status: "paid",
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]),

        Payment.aggregate([
          {
            $match: {
              owner: new mongoose.Types.ObjectId(vendorId),
              paymentType: "refund",
              status: "refunded",
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]),

        Payment.aggregate([
          {
            $match: {
              owner: new mongoose.Types.ObjectId(vendorId),
              paymentMethod: "COD",
              paymentType: "booking",
              status: { $in: ["pending", "created"] },
            },
          },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
              count: { $sum: 1 },
            },
          },
        ]),
      ]);

    const totalBookingEarnings = bookingEarnings[0]?.total || 0;
    const totalSecurityDeposits = securityDepositEarnings[0]?.total || 0;
    const totalRefunds = refundAmount[0]?.total || 0;
    const reviewStats = await Review.aggregate([
      {
        $match: {
          owner: new mongoose.Types.ObjectId(vendorId),
        },
      },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const averageRating = reviewStats[0]?.averageRating || 0;
    const totalReviews = reviewStats[0]?.totalReviews || 0;

    return res.status(200).json({
      success: true,
      message: "Vendor Dashboard Fetched Successfully",

      dashboard: {
        cars: {
          total: totalCars,
          available: availableCars,
          unavailable: totalCars - availableCars,
        },

        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          active: activeBookings,
          upcoming: upcomingBookings,
          completed: completedBookings,
          cancelled: cancelledBookings,
        },

        earnings: {
          totalBookingEarnings,
          totalRefunds,
          netBookingEarnings: totalBookingEarnings - totalRefunds,
          securityDeposits: totalSecurityDeposits,
          currency: "INR",
        },

        payments: {
          pendingCODCount: pendingCOD[0]?.count || 0,
          pendingCODAmount: pendingCOD[0]?.total || 0,
        },

        reviews: {
          averageRating: Number(averageRating.toFixed(1)),
          totalReviews,
        },
      },
    });
  } catch (error) {
    console.log("Vendor Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed To Fetch Vendor Dashboard",
      error: error.message,
    });
  }
};

export const viewRecentVendorBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      owner: req.vendorId,
    })
      .populate("car", "brand model image year")
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(5);
    return res.status(200).json({
      success: true,
      message: "Recent Bookings Fetched Successfully",
      total: bookings.length,
      bookings,
    });
  } catch (error) {
    console.log("Recent Vendor Bookings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed To Fetch Recent Bookings",
      error: error.message,
    });
  }
};

export const getVendorMonthlyEarnings = async (req, res) => {
  try {
    const vendorId = new mongoose.Types.ObjectId(req.vendorId);
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - 11, 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const earnings = await Payment.aggregate([
      {
        $match: {
          owner: vendorId,
          paymentType: "booking",
          status: "paid",
        },
      },
      {
        $addFields: {
          earningsDate: {
            $ifNull: ["$paidAt", "$createdAt"],
          },
        },
      },
      {
        $match: {
          earningsDate: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$earningsDate" },
            month: { $month: "$earningsDate" },
          },
          totalEarnings: { $sum: "$amount" },
          totalPayments: { $sum: 1 },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]);
    const monthlyEarnings = [];
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const found = earnings.find(
        (item) => item._id.year === year && item._id.month === month,
      );
      monthlyEarnings.push({
        month,
        year,
        monthName: date.toLocaleString("en-IN", { month: "short" }),
        totalEarnings: found?.totalEarnings || 0,
        totalPayments: found?.totalPayments || 0,
      });
    }
    const totalEarnings = monthlyEarnings.reduce(
      (sum, item) => sum + item.totalEarnings,
      0,
    );
    return res.status(200).json({
      success: true,
      message: "Monthly Earnings Fetched Successfully",
      currency: "INR",
      totalEarnings,
      monthlyEarnings,
    });
  } catch (error) {
    console.log("Vendor Monthly Earnings Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed To Fetch Monthly Earnings",
      error: error.message,
    });
  }
};
