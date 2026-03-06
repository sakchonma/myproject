import mongoose from "mongoose"
const { Schema } = mongoose

const MarketPlaceBundleSchema = new Schema({
  name: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  image: [{
    type: String,
    default: []
  }],
  active: {
    type: Boolean,
    default: true
  },
  isBuy: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const MarketPlaceBundle = mongoose.model('MarketPlaceBundle', MarketPlaceBundleSchema)
export default MarketPlaceBundle
