import mongoose from "mongoose"
const { Schema } = mongoose

const PointLevelSchema = new Schema({
  level: {
    type: Number,
    default: null
  },
  Max: {
    type: Number,
    default: null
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

const PointLevel = mongoose.model('PointLevel', PointLevelSchema)
export default PointLevel