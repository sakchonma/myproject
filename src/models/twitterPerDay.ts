import mongoose from "mongoose"
const { Schema } = mongoose

const twitterPerDaySchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  tweet_count: {
    type: Number,
    default: 0
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date,
    default: Date.now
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

const Marketing = mongoose.model('TwitterPerDay', twitterPerDaySchema)
export default Marketing