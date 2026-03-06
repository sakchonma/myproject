import mongoose from "mongoose"
const { Schema } = mongoose

const twitterSchema = new Schema({
  totalFollower: {
    type: Number,
    default: 0
  },
  totalFollowing: {
    type: Number,
    default: 0
  },
  totalTweet: {
    type: Number,
    default: 0
  },
  totalListed: {
    type: Number,
    default: 0
  },
  totalRecentRelated: {
    type: Number,
    default: 0
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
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

const Marketing = mongoose.model('Twitter', twitterSchema)
export default Marketing