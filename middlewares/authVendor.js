
import jwt from "jsonwebtoken";

const authVendor = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.startsWith("Bearer ")
            ? req.headers.authorization.split(" ")[1]
            : null;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please Login First"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.vendorId) {
            return res.status(401).json({
                success: false,
                message: "Invalid Vendor Token"
            });
        }

        req.vendorId = decoded.vendorId;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid Or Expired Token"
        });
    }
};

export default authVendor;
