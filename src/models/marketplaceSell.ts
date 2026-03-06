import mongoose from "mongoose"
const { Schema } = mongoose

const MarketPlaceSellSchema = new Schema({
  item: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceItem'
  },
  bundle: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBundle'
  },
  typeSell: {
    type: String,
    default: null
  },
  ending: {
    type: Date,
    default: 0
  },
  txHash: {
    type: String,
    default: null
  },
  txHashPrice: {
    type: String,
    default: null
  },
  txHashTime: {
    type: String,
    default: null
  },
  txHashCancel: {
    type: String,
    default: null
  },
  isBuy: {
    type: Boolean,
    default: false
  },
  currencyDefault: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  currencyStablecoin: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  priceCurrency: {
    type: String,
    default: null
  },
  priceStablecoin: {
    type: String,
    default: null
  },
  isUnsupportedToken: {
    type: Boolean,
    default: false
  },
  scSell: {
    type: String,
    default: null
  },
  serviceCharge: {
    type: Schema.Types.ObjectId,
    ref: 'serviceCharge'
  },
  view: {
    type: Number,
    default: 0.00
  },
  isActive: {
    type: Boolean,
    default: true
  },
  scPrice: {
    type: String,
    default: null
  },
  scTime: {
    type: String,
    default: null
  },
  scCancel: {
    type: String,
    default: null
  },
  scSellId: {
    type: String,
    default: null
  },
  sellerId: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain',
    default: null
  },
  errorText: {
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

const MarketPlaceSell = mongoose.model('MarketPlaceSell', MarketPlaceSellSchema)
export default MarketPlaceSell
