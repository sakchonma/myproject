import mongoose from "mongoose"
const { Schema } = mongoose

const MarketplaceCollectionSchema = new Schema({
  address: {
    type: String,
    default: null
  },
  tokenStandard: {
    type: String,
    default: null
  },
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  name: {
    type: String,
    default: null
  },
  owner: {
    type: String,
    default: null
  },
  symbol: {
    type: String,
    default: null
  },
  slugName: {
    type: String,
    default: null
  },
  isFulfill: {
    type: Boolean,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  tag: [{
    type: Schema.Types.ObjectId,
    ref: 'Tag',
    default: []
  }],
  logo: {
    type: String,
    default: null
  },
  banner: {
    type: String,
    default: null
  },
  isOwnerUpdated: {
    type: Boolean,
    default: false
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

const MarketplaceCollection = mongoose.model('MarketplaceCollection', MarketplaceCollectionSchema)
export default MarketplaceCollection
