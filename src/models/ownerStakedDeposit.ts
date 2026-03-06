import mongoose from "mongoose"
const { Schema } = mongoose

const OwnerStakedDepositSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  ownerStaked: {
    type: Schema.Types.ObjectId,
    ref: 'OwnerStaked'
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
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

const OwnerStakedDeposit = mongoose.model('OwnerStakedDeposit', OwnerStakedDepositSchema)
export default OwnerStakedDeposit