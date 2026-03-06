import mongoose from "mongoose"
import { BLOG_CLAIM_EVENT } from "../consts/blog"
const { Schema } = mongoose

const ClaimTransactionSchema = new Schema({
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    blogClaimReward: [{
        type: Schema.Types.ObjectId,
        ref: 'BlogClaimReward'
    }],
    blogClaimDonate: [{
        type: Schema.Types.ObjectId,
        ref: "BlogDonate"
    }],
    amount: { //full amount
        type: Number,
        default: 0
    },
    claimAmount: { //claim - fee
        type: Number,
        default: 0
    },
    type: {
        type: String,
        enum: BLOG_CLAIM_EVENT
    },
    fee: {
        type: Number,
        default: 0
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

const ClaimTransaction = mongoose.model('ClaimTransaction', ClaimTransactionSchema)
export default ClaimTransaction