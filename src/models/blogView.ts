import mongoose from "mongoose"
const { Schema } = mongoose

const BlogViewSchema = new Schema({
    blog: {
        type: Schema.Types.ObjectId,
        ref: 'Blog'
    },
    ipAddress: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
})

const BlogView = mongoose.model('BlogView', BlogViewSchema)
export default BlogView