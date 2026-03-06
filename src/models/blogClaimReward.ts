import mongoose from "mongoose"
const { Schema } = mongoose

const BlogClaimRewardSchema = new Schema({
    blog: {
        type: Schema.Types.ObjectId,
        ref: "Blog",
        default: null
    },
    blogEventReward: {
        type: Schema.Types.ObjectId,
        ref: "BlogEventReward"
    },
    follow: {
        type: Schema.Types.ObjectId,
        ref: "Profile",
        default: null
    },
    type: {
        type: String,
        default: ""
    },
    claimStatus: {
        type: Boolean,
        default: false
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

const BlogClaimReward = mongoose.model('BlogClaimReward', BlogClaimRewardSchema)
export default BlogClaimReward
