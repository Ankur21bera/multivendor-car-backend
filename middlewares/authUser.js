// import jwt from 'jsonwebtoken';

// const authUser = async(req,res,next) => {
//     try {
//         const token = req.headers.authorization?.split(" ")[1];
//         if(!token){
//             return res.status(400).json({success:false,message:"Authentication Token Is Required"})
//         }
//         const decoded = jwt.verify(token,process.env.JWT_SECRET);
//         req.userId = decoded.userId;
//         next();
//     } catch (error) {
//         console.log(error);
//         return res.status(401).json({success:false,message:"Invalid Or Expired Token"})
//     }
// }

// export default authUser;



import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authUser = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication Token Is Required"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.userId) {
            return res.status(401).json({
                success: false,
                message: "Invalid User Token"
            });
        }

        const user = await User.findById(decoded.userId)
            .select("_id isBlocked");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User Account Not Found"
            });
        }

        if (user.isBlocked === true) {
            return res.status(403).json({
                success: false,
                message: "Your Account Has Been Blocked By Admin"
            });
        }

        req.userId = user._id;

        next();

    } catch (error) {
        console.log("User Authentication Error:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid Or Expired Token"
        });
    }
};

export default authUser;

