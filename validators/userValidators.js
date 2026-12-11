import { body } from "express-validator";

export const registerValidator = [body("name").trim().notEmpty().withMessage("Name Is Required"),
  body("email").trim().isEmail().withMessage("Please Enter Valid Email"),
  body("password").isLength({min:6}).withMessage("Password Must Be Atleast 6 Characters"),
  body("gender").isIn(["Male", "Female", "Other"]).withMessage("Invalid gender");
  body("mobile").trim().matches(/^\+?[0-9]{10,15}$/).withMessage("Enter a valid mobile number"),
  body("street").trim().notEmpty().withMessage("Street is required"),
  body("city").trim().notEmpty().withMessage("City is required"),
  body("district").trim().notEmpty().withMessage("District is required"),
  body("state").trim().notEmpty().withMessage("State is required"),
  body("pincode").trim().matches(/^[0-9]{4,10}$/).withMessage("Enter a valid pincode"),
  body("country").optional().trim().notEmpty().withMessage("Country cannot be empty"),
];
