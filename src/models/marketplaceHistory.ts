import mongoose from "mongoose"
const { Schema } = mongoose

const MarketPlaceHistorySchema = new Schema({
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
  buy: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBuy'
  },
  offer: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceOffer'
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  price: {
    type: String,
    default: null
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  to: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  statusSc: {
    type: String,
    default: null
  },
  messageSc: {
    type: String,
    default: null
  },
  ipAddress: {
    type: String,
    default: null
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
})

const MarketPlaceHistory = mongoose.model('MarketPlaceHistory', MarketPlaceHistorySchema)
export default MarketPlaceHistory
