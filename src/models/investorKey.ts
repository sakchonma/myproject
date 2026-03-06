import mongoose from "mongoose"
const { Schema } = mongoose

const InvestorKeySchema = new Schema({
  key: {
    type: String,
    default: null
  },
  investor: {
    type: Schema.Types.ObjectId,
    ref: 'InvestorInfo',
    default: null
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  profileOwner: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  active: {
    type: Boolean,
    default: false,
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

const InvestorKey = mongoose.model('InvestorKey', InvestorKeySchema)
export default InvestorKey
