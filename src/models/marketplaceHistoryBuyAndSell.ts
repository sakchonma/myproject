import mongoose from "mongoose"
const { Schema } = mongoose

const MarketPlaceHistoryBuyAndSellSchema = new Schema({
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
  from: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  ipAddress: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
})

const MarketPlaceHistoryBuyAndSell = mongoose.model('MarketPlaceHistoryBuyAndSell', MarketPlaceHistoryBuyAndSellSchema)
export default MarketPlaceHistoryBuyAndSell
