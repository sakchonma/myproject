import mongoose from "mongoose"
const { Schema } = mongoose

const VoteWeightSchema = new Schema({
  //ref collection
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  //TO do id tournament
  votingContest: {
    type: Schema.Types.ObjectId,
    ref: 'VotingContest'
  },
  //point
  pointTokenAnalyze: {
    type: Number,
    default: 1
  },
  pointRoadmap: {
    type: Number,
    default: 1
  },
  pointMarketing: {
    type: Number,
    default: 1
  },
  pointPaper: {
    type: Number,
    default: 1
  },
  pointSocial: {
    type: Number,
    default: 1
  },
  pointProdWeb: {
    type: Number,
    default: 1
  },
  pointDevAdvisor: {
    type: Number,
    default: 1
  },
  pointUserVolume: {
    type: Number,
    default: 1
  },
  avgPoint: {
    type: Number,
    default: 1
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

const VoteWeight = mongoose.model('VoteWeight', VoteWeightSchema)
export default VoteWeight