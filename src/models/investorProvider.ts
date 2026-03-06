import mongoose from "mongoose"
const { Schema } = mongoose

const InvestorProviderSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  message: {
    type: String,
    default: null
  },
  role: {
    type: String,
    default: null
  },
  status: {
    type: String,
    default: 'Pending'
  },
  isUse: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  isPin: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  },
  title: {
    type: String,
    default: null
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

const InvestorProvider = mongoose.model('InvestorProvider', InvestorProviderSchema)
export default InvestorProvider