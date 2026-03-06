import mongoose from "mongoose"
const { Schema } = mongoose

const TransactionLootBoxSchema = new Schema({
  transactionHash: {
    type: String,
    default: null
  },
  transactionType: {
    type: String,
    default: null
  },
  amount: {
    type: Number,
    default: 0
  },
  blockNumber: Number,
  status: {
    type: String,
    default: null
  },
  additionalData: {
    type: Object,
    default: {}
  },
  fromAddress: {
    type: String,
    default: null
  },
  toAddress: {
    type: String,
    default: null
  },
  isFromJob: {
    type: Boolean,
    default: false,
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

const TransactionLootBox = mongoose.model('TransactionLootBox', TransactionLootBoxSchema)
export default TransactionLootBox