import mongoose from "mongoose"
const { Schema } = mongoose

const RewardTransactionSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  votingContest: {
    type: Schema.Types.ObjectId,
    ref: 'VotingContest'
  },
  address: String,
  reward: Number,
  rewardVote: {
    type: Number,
    default: 0
  },
  rewardComment: {
    type: Number,
    default: 0
  },
  isWithdraw: {
    type: Boolean,
    default: false,
  },
  claimAt: {
    type: Date,
    default: null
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

const RewardTransaction = mongoose.model('RewardTransaction', RewardTransactionSchema)
export default RewardTransaction