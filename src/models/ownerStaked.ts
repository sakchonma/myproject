import mongoose from "mongoose"
const { Schema } = mongoose

const OwnerStakedSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  title: String,
  description: String,
  stakingAddress: String,
  tokenAddress: String,
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: Date.now
  },
  userStakeLimit: Number,
  poolStakeLimit: Number,
  percentage: Number,
  stakingOwner: String,
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  isAddPoolReward: {
    type: Boolean,
    default: false
  },
  isWithdraw: {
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

const OwnerStaked = mongoose.model('OwnerStaked', OwnerStakedSchema)
export default OwnerStaked