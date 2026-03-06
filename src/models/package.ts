import mongoose from "mongoose"

const { Schema } = mongoose

const packageSchema = new Schema({
  type: String,
  title: String,
  description: [{
    type: String
  }],
  price: Number,
  limitVote: Number,
  limitComment: Number,
  limitBanner: Number,
  tokenStake: Number,
  tokenVote: Number,
  tokenComment: Number,
  tokenFree: Number,
  tokenMarketing: Number,
  tokenGas: Number,
  rewardPerVot: Number,
  rewardPerComment: Number,
  isFree: {
    type: Boolean,
    default: false,
  },
  //new
  limitMarketingPromote: Number,
  isDownload: {
    type: Boolean,
    default: false,
  },
  isViewChart: {
    type: Boolean,
    default: false,
  },
  isOpenApi: {
    type: Boolean,
    default: false,
  },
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

const Package = mongoose.model('Package', packageSchema)
export default Package