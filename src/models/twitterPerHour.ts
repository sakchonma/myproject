import mongoose from "mongoose"
const { Schema } = mongoose

const twitterPerHourSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  tweet_count: {
    type: Number,
    default: 0
  },
  daysOfWeek: {
    type: String,
  },
  hours: {
    type: Number,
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

const Marketing = mongoose.model('TwitterPerHour', twitterPerHourSchema)
export default Marketing