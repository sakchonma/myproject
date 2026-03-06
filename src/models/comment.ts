import mongoose from "mongoose"
const { Schema } = mongoose

const CommentSchema = new Schema({
  numberComment: {
    type: Number,
    default: 0
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  like: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
  dislike: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
  votingContest: {
    type: Schema.Types.ObjectId,
    ref: 'VotingContest'
  },
  likeCount: {
    type: Number,
    default: 0
  },
  dislikeCount: {
    type: Number,
    default: 0
  },
  report: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
  reportCount: {
    type: Number,
    default: 0
  },
  comment: String,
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
  }
})

const Comment = mongoose.model('Comment', CommentSchema)
export default Comment