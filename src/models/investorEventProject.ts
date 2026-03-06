import mongoose from "mongoose"
const { Schema } = mongoose

const InvestorEventProjectSchema = new Schema({
  investor: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  eventType: {
    type: String,
    default: null
  },
  link: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  provider: {
    type: Schema.Types.ObjectId,
    ref: 'InvestorProvider'
  },
  active: {
    type: Boolean,
    default: true
  },
  isPin: {
    type: Boolean,
    default: false
  },
  isDone: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }
})

const InvestorEventProject = mongoose.model('InvestorEventProject', InvestorEventProjectSchema)
export default InvestorEventProject