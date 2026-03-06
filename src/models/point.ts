import mongoose from "mongoose"
const { Schema } = mongoose

const PointSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  quantityPoint: {
    type: Number,
    default: null
  },
  spentPoints: {
    type: Number,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  feature: {
    type: Schema.Types.ObjectId,
    ref: 'Feature'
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

const Point = mongoose.model('Point', PointSchema)
export default Point