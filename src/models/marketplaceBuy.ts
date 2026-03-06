import mongoose from "mongoose"
const { Schema } = mongoose
import {
  IS_SC_STATUS
} from "../consts/marketplace"

const MarketPlaceBuySchema = new Schema({
  item: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceItem'
  },
  bundle: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBundle'
  },
  offer: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceOffer'
  },
  txHash: {
    type: String,
    default: null
  },
  txHashOffer: {
    type: String,
    default: null
  },
  scBuy: {
    type: String,
    default: IS_SC_STATUS[0]
  },
  scOffer: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  sell: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceSell'
  },
  buyer: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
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

const MarketPlaceBuy = mongoose.model('MarketPlaceBuy', MarketPlaceBuySchema)
export default MarketPlaceBuy
