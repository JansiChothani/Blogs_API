import mongoose from "mongoose";

const connection = () =>{
    try{
        mongoose.connect("mongodb://localhost:27017/blog")
        console.log("Database connection successfully...");
    }
    catch(error){
        console.log(error)
    }
}
export default connection