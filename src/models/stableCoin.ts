import mongoose from "mongoose"
const { Schema } = mongoose

const StableCoinSchema = new Schema({
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  symbol: {
    type: String,
    default: null
  },
  currencyName: {
    type: String,
    default: null
  },
  isStablecoin: {
    type: Boolean,
    default: false
  },
  image: {
    type: String,
    default: null
  },
  addressCoin: {
    type: String,
    default: null
  },
  feature: {
    type: Schema.Types.ObjectId,
    ref: 'Feature'
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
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

const StableCoin = mongoose.model('StableCoin', StableCoinSchema)
export default StableCoin
