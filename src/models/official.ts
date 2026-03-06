import mongoose from "mongoose"
const { Schema } = mongoose

const officialSchema = new Schema({
  avgTotalResult: {
    type: Number,
    default: 0
  },
  maxTotalResult: {
    type: Number,
    default: 0
  },
  points: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0,
    },
  }],
  totalAccount: {
    type: Number,
    default: 0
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

const Marketing = mongoose.model('Official', officialSchema)
export default Marketing