import mongoose from "mongoose"
const { Schema } = mongoose

const BalanceSchema = new Schema({
  address: {
    type: String,
    default: null
  },
  contractAddress: {
    type: String,
    default: null
  },
  balance: {
    type: String,
    default: null
  },
  currency: {
    type: String,
    default: null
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

const Balance = mongoose.model('Balance', BalanceSchema)
export default Balance