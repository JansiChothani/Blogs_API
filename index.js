import express from "express";
import db from "./db.js";
import User from "./user_schema.js";
import bcrypt from "bcrypt"
import {auth, blocklist} from "./middleware.js"
import jwt from "jsonwebtoken"
import Blog from "./blog_schema.js";

const app = express();
app.use(express.json());
db();

app.post("/register", async (req,res) => {
    try{
        const {name, email, password} = req.body;
        const hashpassword = await bcrypt.hash(password, 10);
        const user = new User({
            name,
            email,
            password : hashpassword
        })
        await user.save();
        return res.status(200).json({message : "User registered successfully...", user});
    }
    catch(error){
        console.log(error)
        return res.status(400).json({message : "User registration failed..."})
    }
})

app.post("/login", async (req, res) => {
    try{
        const {email, password} = req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({message: "User not found..."});
        }
        const ismatch = await bcrypt.compare(password, user.password);
        if(!ismatch){
            return res.status(400).json({message : "Invalid Password..."})
        }
        const token = jwt.sign({id : user._id}, "secretkey")
        return res.status(200).json({message : "Login successfull...", token});
    }
    catch(error){
        console.log(error)
        return res.status(400).json({message : "Login failed..."});
    }
})

app.post("/logout", auth, async(req,res) => {
    try{
        const token = req.headers.authorization;
        blocklist.push(token);
        return res.status(200).json({message : "Logout successfull...."});
    }
    catch(error){
        console.log(error);
        return res.status(400).json({message : "Logout failed.."});
    }
})

app.post("/create/blog", auth, async (req, res) => {
    try{
        const { title, description } = req.body;
        const blog = new Blog({
            title,
            description,
            user : req.user.id
        })
        await blog.save();
        return res.status(200).json({message : "Blog created successfully...", blog})
    }
    catch(error){
        console.log(error)
        return res.status(400).json({message : "Blog creation failed..."});
    }
})

app.put("/update/blog/:id", auth, async(req, res) => {
    try{
        const blog = await Blog.findById(req.params.id);
        if(!blog){
            return res.status(400).json({message : "Blog not found..."});
        }
        blog.title = req.body.title;
        blog.description = req.body.description;
        await blog.save();
        return res.status(200).json({message : "Blog updated successfully...", blog})
    }
    catch(error){
        console.log(error)
        return res.status(400).json({message : "Blog updation failed..."})
    }
})

app.delete("/delete/blog/:id", auth, async(req, res) => {
    try{
        const blog = await Blog.findById(req.params.id);
        if(!blog){
            return res.status(400).json({message : "Blog not found"})
        }
        await blog.deleteOne();
        return res.status(200).json({message : "Blog deleted successfully..."});
    }
    catch(error){
        console.log(error)
        return res.status(400).json({message : "Blog deletion failed..."})
    }
})

app.get("/blogs", auth, async(req,res) => {
    try{
        const blogs = await Blog.find();
        if(!blogs){
            return res.status(400).json({message : "Blogs not found..."});
        }
        return res.status(200).json({message : "Blogs fetched successfully...", blogs});
    }
    catch(error){
        console.log(error);
        return res.status(400).json({message : "Blogs fetching failed..."});
    }
})

app.listen(4000, () => 
    console.log("Server is running on port 4000..."));