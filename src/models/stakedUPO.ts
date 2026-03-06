import mongoose from "mongoose"
const { Schema } = mongoose

const StakedUPOSchema = new Schema({
  title: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  stakingAddress: {
    type: String,
    default: null
  },
  tokenAddress: {
    type: String,
    default: null
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: Date.now
  },
  userStakeLimit: {
    type: Number,
    default: 0
  },
  poolStakeLimit: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0
  },
  duration: {
    type: Number,
    default: 0
  },
  abiName: {
    type: String,
    default: null
  },
  tokenSymbol: {
    type: String,
    default: null
  },
  active: {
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

const StakedUPO = mongoose.model('StakedUPO', StakedUPOSchema)
export default StakedUPO