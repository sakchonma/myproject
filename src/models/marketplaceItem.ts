import mongoose from "mongoose"
const { Schema } = mongoose

const MarketPlaceItemSchema = new Schema({
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  sellerId: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  item: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceItem'
  },
  bundle: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceBundle'
  },
  sale: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlaceSale'
  },
  contractAddress: {
    type: String,
    default: null
  },
  tokenStandard: {
    type: String,
    default: null
  },
  tokenId: {
    type: String,
    default: null
  },
  name: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  urlImage: {
    type: String,
    default: null
  },
  tag: [{
    type: Schema.Types.ObjectId,
    ref: 'Tag'
  }],
  active: {
    type: Boolean,
    default: true
  },
  isBuy: {
    type: Boolean,
    default: false
  },
  amount: {
    type: Number,
    default: 0
  },
  withinOrganization: {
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

const MarketPlaceItem = mongoose.model('MarketPlaceItem', MarketPlaceItemSchema)
export default MarketPlaceItem
