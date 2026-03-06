import mongoose from "mongoose"
const { Schema } = mongoose

const LendingCollateralSchema = new Schema({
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
  itemAddress: {
    type: String,
    default: null
  },
  tokenId: {
    type: String,
    default: null
  },
  tokenStandard: {
    type: String,
    default: null
  },
  name: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  urlImage: {
    type: String,
    default: null
  },
  amount: {
    type: Number,
    default: 0
  },
  note: {
    type: String,
    default: null
  },
  active: {
    type: Boolean,
    default: false
  },
  isCollateral: {
    type: Boolean,
    default: false
  },
  isDelete: {
    type: Boolean,
    default: false
  },
  loanPrincipal: {
    type: String,
    default: null
  },
  payment: {
    type: [{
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
      }
    }],
    default: []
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

const LendingCollateral = mongoose.model('LendingCollateral', LendingCollateralSchema)
export default LendingCollateral