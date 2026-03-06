import mongoose from "mongoose"
const { Schema } = mongoose

const FeeSchema = new Schema({
  isActive: {
    type: Boolean,
    default: true
  },
  feature: {
    type: String,
    default: null
  },
  subService: {
    type: String,
    default: null
  },
  isUnsupportedToken: {
    type: Boolean,
    default: false
  },
  token: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  minPrice: {
    type: String,
    default: null
  },
  fee: {
    type: Number,
    default: 0
  },
  isMinPriceLower: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  updatedBy: {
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

const Fee = mongoose.model('Fee', FeeSchema)
export default Fee
