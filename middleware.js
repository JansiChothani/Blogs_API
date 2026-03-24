import jwt from "jsonwebtoken"

export const blocklist = [];

export const auth = async (req, res, next) => {
    try {
        const token = req.headers.authorization;
        if(!token){
            return res.status(400).json({message : "Token not found.."})
        }
        if(blocklist.includes(token)){
            return res.status(400).json({message : "Token expired..."});
        }
        const decoded = jwt.verify(token, "secretkey");
        req.user = decoded;
        next();
    }
    catch(error){
        console.log(error)
        return res.status(400).json({message : "Authentication failed..."})
    }
}

