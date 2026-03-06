import mongoose from "mongoose"
const { Schema } = mongoose
import { STATUSTRANSFER } from '../consts/blogtransfer'

const BlogTransferSchema = new Schema({
  seller: {
    type: Schema.Types.ObjectId,
    ref: "Profile",
  },
  buyer: {
    type: Schema.Types.ObjectId,
    ref: "Profile",
  },
  blog: {
    type: Schema.Types.ObjectId,
    ref: 'Blog'
  },
  status: {
    type: String,
    default: STATUSTRANSFER[0],
    enum: STATUSTRANSFER,
  },
  amountUPO: {
    type: Number,
    default: 0
  },
  txHash: {
    type: String,
    default: null
  },
  purchasedAt: {
    type: Date,
    default: Date.now
  },
})

const BlogTransfer = mongoose.model('BlogTransfer', BlogTransferSchema)
export default BlogTransfer
