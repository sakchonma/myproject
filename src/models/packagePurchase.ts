import mongoose from "mongoose"
const { Schema } = mongoose

const PackagePurchaseSchema = new Schema({
  package: {
    type: Schema.Types.ObjectId,
    ref: 'Package'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  contest: {
    type: Schema.Types.ObjectId,
    ref: 'VotingContest'
  },
  price: Number,
  tokenStake: Number,
  tokenVote: Number,
  tokenComment: Number,
  tokenFree: Number,
  tokenMarketing: Number,
  tokenGas: Number,
  //new
  apiKey: String,
  //
  active: {
    type: Boolean,
    default: true,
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

const PackagePurchase = mongoose.model('PackagePurchase', PackagePurchaseSchema)
export default PackagePurchase