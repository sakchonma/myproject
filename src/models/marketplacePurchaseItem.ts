import mongoose from "mongoose"
const { Schema } = mongoose

import {
  TOKEN_STANDARD,
  PURCHASE_SC_STATUS
} from "../consts/marketplace"

const MarketPlacePurchaseItemSchema = new Schema({
  address: {
    type: String,
    default: null
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin',
    default: null
  },
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain',
    default: null
  },
  tokenStandard: {
    type: String,
    enum: TOKEN_STANDARD,
    default: TOKEN_STANDARD[0]
  },
  name: {
    type: String,
    default: null
  },
  image: {
    type: String,
    default: null
  },
  tokenId: {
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

const MarketPlacePurchaseItem = mongoose.model('MarketPlacePurchaseItem', MarketPlacePurchaseItemSchema)
export default MarketPlacePurchaseItem
