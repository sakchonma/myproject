import mongoose from "mongoose"
const { Schema } = mongoose

const LendingConditionSchema = new Schema({
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  active: {
    type: Boolean,
    default: false
  },
  minAmount: {
    type: String,
    default: null
  },
  maxAmount: {
    type: String,
    default: null
  },
  isDelete: {
    type: Boolean,
    default: false
  },
  payment: {
    type: {
      loanTerm: {
        type: Number,
        default: 0
      },
      paymentFrequency: {
        type: Number,
        default: 0
      },
      minApr: {
        type: Number,
        default: 0
      },
      maxApr: {
        type: Number,
        default: 0
      },
      loanExtensionTime: {
        type: Number,
        default: 0
      }
    },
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

const LendingCondition = mongoose.model('LendingCondition', LendingConditionSchema)
export default LendingCondition