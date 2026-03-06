import mongoose from "mongoose"
import {
  SOCIALTYPE,
} from "../consts/investor"
const { Schema } = mongoose

const InvestorInfoSchema = new Schema({
  addressWallet: {
    type: String,
    default: null
  },
  name: {
    type: String,
    default: null
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  profileInvestor: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  profileOwner: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  contacts: [{
    socialType: {
      type: String,
      default: SOCIALTYPE[0],
      enum: SOCIALTYPE,
    },
    url: {
      type: String,
      default: "",
    }
  }],
  information: {
    type: String,
    default: null
  },
  suggestions: {
    type: Array,
    default: []
  },
  emailVerification: {
    type: String,
    default: null
  },
  active: {
    type: Boolean,
    default: true
  },
  ownerApprove: {
    type: Boolean,
    default: false
  },
  provide: [{
    type: Schema.Types.ObjectId,
    ref: 'InvestorProvider'
  }],
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  updatedBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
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

const InvestorInfo = mongoose.model('InvestorInfo', InvestorInfoSchema)
export default InvestorInfo