import mongoose from "mongoose"
const { Schema } = mongoose

const VoteSchema = new Schema({
  //ref collection
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  votingContest: {
    type: Schema.Types.ObjectId,
    ref: 'VotingContest'
  },
  address: String,
  level: {
    type: Number,
    default: 1
  },
  numberVote: {
    type: Number,
    default: 0
  },
  //vote
  voteTokenAnalyze: {
    type: Number,
    default: 1
  },
  voteRoadmap: {
    type: Number,
    default: 1
  },
  voteMarketing: {
    type: Number,
    default: 1
  },
  votePaper: {
    type: Number,
    default: 1
  },
  voteSocial: {
    type: Number,
    default: 1
  },
  voteProdWeb: {
    type: Number,
    default: 1
  },
  voteDevAdvisor: {
    type: Number,
    default: 1
  },
  voteUserVolume: {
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
  //avg
  avgVote: {
    type: Number,
    default: 1
  },
  avgPoint: {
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

const Vote = mongoose.model('Vote', VoteSchema)
export default Vote