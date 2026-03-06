import mongoose from "mongoose"
const { Schema } = mongoose

const serviceChargeSchema = new Schema({
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  token: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  serviceCharge: {
    type: Number,
    default: 0
  },
  creatorFee: {
    type: Number,
    default: 0
  },
  feature: {
    type: Schema.Types.ObjectId,
    ref: 'Feature'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isUnsupportedToken: {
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
  },
})

const serviceCharge = mongoose.model('serviceCharge', serviceChargeSchema)
export default serviceCharge