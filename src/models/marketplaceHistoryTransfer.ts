import mongoose from "mongoose"
const { Schema } = mongoose

const MarketPlaceHistoryTransferSchema = new Schema({
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  buyer: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  addressOwner: {
    type: String,
    default: null
  },
  addressBuyer: {
    type: String,
    default: null
  },
  additionalData: {
    type: Object,
    default: null
  },
  tokenId: {
    type: String,
    default: null
  },
  contractAddess: {
    type: String,
    default: null
  },
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
})

const MarketPlaceHistoryTransfer = mongoose.model('MarketPlaceHistoryTransfer', MarketPlaceHistoryTransferSchema)
export default MarketPlaceHistoryTransfer
