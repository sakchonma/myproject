import mongoose from "mongoose"
const { Schema } = mongoose
import { PURCHASE_SC_STATUS } from '../consts/marketplace'
const MarketPlacePurchaseSchema = new Schema({
  seller: {
    type: Schema.Types.ObjectId,
    ref: 'Profile',
    default: null
  },
  purchaseOrder: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlacePurchaseOrder',
    default: null
  },
  item: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceItem',
    default: null
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin',
    default: null
  },
  amount: {
    type: Number,
    default: null
  },
  price: {
    type: String,
    default: null
  },
  scStatus: {
    type: String,
    enum: PURCHASE_SC_STATUS,
    default: null
  },
  txHash: {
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

const MarketPlacePurchase = mongoose.model('MarketPlacePurchase', MarketPlacePurchaseSchema)
export default MarketPlacePurchase
