import mongoose from "mongoose"
const { Schema } = mongoose

const StakedUPODepositSchema = new Schema({
  stakedUPO: {
    type: Schema.Types.ObjectId,
    ref: 'StakedUPO'
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  fromContract: {
    type: Boolean,
    default: false
  },
  claimStatus: {
    type: Boolean,
    default: false
  },
  amount: {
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

const StakedUPODeposit = mongoose.model('StakedUPODeposit', StakedUPODepositSchema)
export default StakedUPODeposit