import mongoose from "mongoose"

const blogschema = new mongoose.Schema({
    title : String,
    description : String
})

const Blog = mongoose.model("Blog", blogschema);

export default Blog