import mongoose from "mongoose"
const { Schema } = mongoose

const BlogDonateSchema = new Schema({
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    blog: {
        type: Schema.Types.ObjectId,
        ref: 'Blog'
    },
    amount: {
        type: Number,
        default: 0
    },
    claimStatus: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
})

const BlogDonate = mongoose.model('BlogDonate', BlogDonateSchema)
export default BlogDonate