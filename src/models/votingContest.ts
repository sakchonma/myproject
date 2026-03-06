import mongoose from "mongoose"
const { Schema } = mongoose

const VotingContestSchema = new Schema({
  //ref collection
  project: [{
    type: Schema.Types.ObjectId,
    ref: 'Project'
  }],
  type: String,//1d 7d 1m 3m
  startTimeAt: {
    type: Date,
    default: Date.now
  },
  endTimeAt: {
    type: Date,
    default: Date.now
  },
  package: {
    type: Schema.Types.ObjectId,
    ref: 'Package',
    default: null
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

const VotingContest = mongoose.model('VotingContest', VotingContestSchema)
export default VotingContest