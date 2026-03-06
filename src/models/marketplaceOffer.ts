import mongoose from "mongoose"
const { Schema } = mongoose
import {
  OFFER_ROLE,
  IS_SC_STATUS
} from "../consts/marketplace"

const MarketPlaceOfferSchema = new Schema({
  priceOffer: {
    type: String,
    default: null
  },
  difference: {
    type: Number,
    default: 0
  },
  from: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  to: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  priceCounter: {
    type: String,
    default: null
  },
  currencyDefault: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  item: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceItem'
  },
  bundle: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBundle'
  },
  sell: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceSell'
  },
  txHash: {
    type: String,
    default: null
  },
  scCreate: {
    type: String,
    default: IS_SC_STATUS[0],
    enum: IS_SC_STATUS,
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  isOffer: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    default: OFFER_ROLE[0],
    enum: OFFER_ROLE,
  },
  status: {
    type: String,
    default: null
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  buyer: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  seller: {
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

const MarketPlaceOffer = mongoose.model('MarketPlaceOffer', MarketPlaceOfferSchema)
export default MarketPlaceOffer
