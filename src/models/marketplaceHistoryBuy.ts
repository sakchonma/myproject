import mongoose from "mongoose"
const { Schema } = mongoose
import {
  IS_SC_STATUS
} from "../consts/marketplace"

const MarketPlaceHistoryBuySchema = new Schema({
  item: [{
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceItem'
  }],
  bundle: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBundle'
  },
  seller: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  buyer: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  sell: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceSell'
  },
  buy: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBuy'
  },
  price: {
    type: String,
    default: null
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  txHash: {
    type: String,
    default: null
  },
  scStatus: {
    type: String,
    default: IS_SC_STATUS[0],
    enum: IS_SC_STATUS,
  },
  scText: {
    type: String,
    default: null
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
})

const MarketPlaceHistoryBuy = mongoose.model('MarketPlaceHistoryBuy', MarketPlaceHistoryBuySchema)
export default MarketPlaceHistoryBuy
