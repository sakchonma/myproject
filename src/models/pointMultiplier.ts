import mongoose from "mongoose"
const { Schema } = mongoose

const PointMultiplierSchema = new Schema({
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  multiplier: {
    type: Number,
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

const PointMultiplier = mongoose.model('PointMultiplier', PointMultiplierSchema)
export default PointMultiplier