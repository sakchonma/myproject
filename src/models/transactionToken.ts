import mongoose from "mongoose"
const { Schema } = mongoose

const transactionTokenSchema = new Schema({
  chainId: {
    type: String,
  },
  token: {
    type: String,
  },
  countTransaction: {
    type: Number,
    default: 0
  },
  datetime: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

const transactionToken = mongoose.model('transactionToken', transactionTokenSchema)
export default transactionToken