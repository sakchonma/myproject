import mongoose from "mongoose"
const { Schema } = mongoose

const BlogEventRewardSchema = new Schema({
    eventName: {
        type: String,
        default: ""
    },
    rewardAmount: {
        type: Number,
        default: 0
    },
    type: {
        type: String,
        default: ""
    },
    statusBlog: {
        type: String,
        default: ""
    },
    amount: {
        type: Number,
        default: 0
    },
    isOnSmartContract: {
        type: Boolean,
        default: false
    },
    transactionHash: {
        type: String,
        default: ""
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

const BlogEventReward = mongoose.model('BlogEventReward', BlogEventRewardSchema)
export default BlogEventReward
