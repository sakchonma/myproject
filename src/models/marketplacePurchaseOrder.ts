import mongoose from "mongoose"
const { Schema } = mongoose

import {
  TOKEN_STANDARD,
  PURCHASE_SC_STATUS
} from "../consts/marketplace"

const MarketPlacePurchaseOrderSchema = new Schema({
  service: {
    type: Schema.Types.ObjectId,
    ref: 'ServiceCharge',
    default: null
  },
  purchaseItem: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlacePurchaseItem',
    default: null
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin',
    default: null
  },
  price: {
    type: String,
    default: null
  },
  amount: {
    type: Number,
    default: null
  },
  priceAmount: {
    type: String,
    default: null
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile',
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

const MarketPlacePurchaseOrder = mongoose.model('MarketPlacePurchaseOrder', MarketPlacePurchaseOrderSchema)
export default MarketPlacePurchaseOrder
