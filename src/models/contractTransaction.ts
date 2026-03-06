import mongoose from "mongoose"
const { Schema } = mongoose

import {
  EVENT
} from "../consts/contractTransaction"
const contractTransactionSchema = new Schema({
  address: String,
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  event: {
    type: String,
    default: EVENT[0],
    enum: EVENT
  },
  txHash: String,
  amount: Number,
  fee: Number,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

const contractTransaction = mongoose.model('contractTransaction', contractTransactionSchema)
export default contractTransaction