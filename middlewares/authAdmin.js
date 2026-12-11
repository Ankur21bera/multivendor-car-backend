import jwt from 'jsonwebtoken';

const authAdmin = async(req,res,next) => {
    try {
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({success:false,message:"Token Is Missing"})
        }
        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token,process.env.JWT_SECRET);
        if(decoded.role !== "admin" || !decoded.id){
            return res.status(403).json({success:false,message:"Access Denied Admin Only"})
        }
        req.adminId = decoded.id;
        next();
    } catch (error) {
        console.log(error);
        return res.status(500).json({success:false,message:"Something Went Wrong"})
    }
}

export default authAdmin;