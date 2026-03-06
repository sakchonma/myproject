import mongoose from "mongoose"
const { Schema } = mongoose
import {
  IS_SC_STATUS
} from "../consts/marketplace"

const MarketPlaceHistoryOfferSchema = new Schema({
  scStatus: {
    type: String,
    default: IS_SC_STATUS[0],
    enum: IS_SC_STATUS,
  },
  scText: {
    type: String,
    default: null
  },
  item: [{
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceItem'
  }],
  bundle: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBundle'
  },
  from: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  to: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  sell: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceSell'
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  offer: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceOffer'
  },
})

const MarketPlaceHistoryOffer = mongoose.model('MarketPlaceHistoryOffer', MarketPlaceHistoryOfferSchema)
export default MarketPlaceHistoryOffer
