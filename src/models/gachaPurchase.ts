import mongoose from "mongoose"
const { Schema } = mongoose
import {
  IS_SC_STATUS
} from "../consts/gacha"

const GachaPurchaseSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  gacha: {
    type: Schema.Types.ObjectId,
    ref: 'Gacha'
  },
  requestId: {
    type: String,
    default: null
  },
  price: {
    type: Number,
    default: 0
  },
  claimStatus: {
    type: Boolean,
    default: false
  },
  items: {
    type: Schema.Types.ObjectId,
    ref: 'GachaItemSet',
    default: null
  },
  active: {
    type: Boolean,
    default: true
  },
  txHash: {
    type: String,
    default: null
  },
  isScBuy: {
    type: String,
    default: IS_SC_STATUS[3],
    enum: IS_SC_STATUS,
  },
  chain: {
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
  }
})

const GachaPurchase = mongoose.model('GachaPurchase', GachaPurchaseSchema)
export default GachaPurchase