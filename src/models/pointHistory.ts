import mongoose from "mongoose"
const { Schema } = mongoose

const PointHistorySchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  point: {
    type: Schema.Types.ObjectId,
    ref: 'Point'
  },
  feature: {
    type: Schema.Types.ObjectId,
    ref: 'Feature'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expire: {
    type: Date,
    default: Date.now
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

const PointHistory = mongoose.model('PointHistory', PointHistorySchema)
export default PointHistory