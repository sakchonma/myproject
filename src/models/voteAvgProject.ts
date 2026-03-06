import mongoose from "mongoose"
const { Schema } = mongoose

const VoteAvgProjectSchema = new Schema({
  //ref collection
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  votingContest: {
    type: Schema.Types.ObjectId,
    ref: 'VotingContest'
  },
  //vote
  percentTokenAnalyze: {
    type: Number,
    default: 1
  },
  percentRoadmap: {
    type: Number,
    default: 1
  },
  percentMarketing: {
    type: Number,
    default: 1
  },
  percentPaper: {
    type: Number,
    default: 1
  },
  percentSocial: {
    type: Number,
    default: 1
  },
  percentProdWeb: {
    type: Number,
    default: 1
  },
  percentDevAdvisor: {
    type: Number,
    default: 1
  },
  percentUserVolume: {
    type: Number,
    default: 1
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
  rating: {
    type: Number,
    default: 1
  },
  countVoting: {
    type: Number,
    default: 1
  },
  //stat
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

const VoteAvgProject = mongoose.model('VoteAvgProject', VoteAvgProjectSchema)
export default VoteAvgProject