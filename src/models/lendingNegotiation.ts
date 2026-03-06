import mongoose from "mongoose"
const { Schema } = mongoose

const LendingNegotiationSchema = new Schema({
  from: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  to: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  collateral: {
    type: Schema.Types.ObjectId,
    ref: 'LendingCollateral'
  },
  loanPrincipal: {
    type: String,
    default: null
  },
  payment: {
    loanTerm: {
      type: Number,
      default: 0
    },
    paymentFrequency: {
      type: Number,
      default: 0
    },
    apr: {
      type: Number,
      default: 0
    },
    loanExtensionTime: {
      type: Number,
      default: 0
    }
  },
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  isAgreement: {
    type: Boolean,
    default: false
  },
  isAccept: {
    type: Boolean,
    default: false
  },
  isReject: {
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
  }
})

const LendingNegotiation = mongoose.model('LendingNegotiation', LendingNegotiationSchema)
export default LendingNegotiation