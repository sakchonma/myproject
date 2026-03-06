import mongoose from "mongoose"
const { Schema } = mongoose

const marketingSchema = new Schema({
  avgTotalFollower: {
    type: Number,
    default: 0
  },
  avgTotalFollowing: {
    type: Number,
    default: 0
  },
  avgTotalTweet: {
    type: Number,
    default: 0
  },
  avgTotalListed: {
    type: Number,
    default: 0
  },
  avgTotalRecentRelated: {
    type: Number,
    default: 0
  },
  maxTotalFollower: {
    type: Number,
    default: 0
  },
  maxTotalFollowing: {
    type: Number,
    default: 0
  },
  maxTotalTweet: {
    type: Number,
    default: 0
  },
  maxTotalListed: {
    type: Number,
    default: 0
  },
  maxTotalRecentRelated: {
    type: Number,
    default: 0
  },
  followerPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0
    },
  }],
  followingPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0
    },
  }],
  tweetPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0
    },
  }],
  listedPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0
    },
  }],
  recentRelatedPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0
    },
  }],
  totalAccount: {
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

const Marketing = mongoose.model('Marketing', marketingSchema)
export default Marketing