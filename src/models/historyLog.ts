import mongoose from "mongoose"
const { Schema } = mongoose

const HistoryLogSchame = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  activities: {
    type: String,
    default: null
  },
  ip: {
    type: String,
    default: null
  },
  application: {
    type: String,
    default: null
  },
  os: {
    type: String,
    default: null
  },
  browserVersion: {
    type: String,
    default: null
  },
  dataPost: {
    type: String,
    default: null
  },
  statusCode: {
    type: Number,
    default: null
  },
  status: {
    type: Boolean,
    default: null
  },
  createdAt: {
    type: Date,
    default: new Date()
  }
})

const HistoryLog = mongoose.model('HistoryLog', HistoryLogSchame)
export default HistoryLog
