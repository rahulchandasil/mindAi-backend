const jwt = require("jsonwebtoken");
const userModel = require("../models/user.model.js");
const config = require ("../config/config.js");
const UserModel = require("../models/user.model.js");
const protect = async(req,res,next)=>{
    let token;
    try{
        if(req.headers.authorization && req.headers.authorization.startsWith("Bearer")
        ){
         token = req.headers.authorization.split(" ")[1];
         const decoded = jwt.verify(token,config.JWT_TOKEN);
         req.user = await UserModel.findById(decoded.id).select("-pasword");
         next()
        }else{
             return res.status(401).json({
        message: "Not authorized, no token",
      });
    }
    }catch(error){
        return res.status(401).json({
        message: "Not authorized, token failed",
    });
  }
};
module.exports = {protect};