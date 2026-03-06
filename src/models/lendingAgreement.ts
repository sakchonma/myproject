import mongoose from "mongoose"
const { Schema } = mongoose

const LendingAgreementSchema = new Schema({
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
    fees: {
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
  to: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  isLoan: {
    type: Boolean,
    default: false
  },
  startDate: {
    type: Date,
    default: null
  },
  interest: {
    type: String,
    default: null
  },
  txHashCreate: {
    type: String,
    default: null
  },
  scCreate: {
    type: String,
    default: null
  },
  scLoanAgreementId: {
    type: String,
    default: null
  },
  txHashCancel: {
    type: String,
    default: null
  },
  isReject: {
    type: Boolean,
    default: false
  },
  scCancel: {
    type: String,
    default: null
  },
  txHashAccept: {
    type: String,
    default: null
  },
  scAccept: {
    type: String,
    default: null
  },
  isPaymentProcessing: {
    type: Boolean,
    default: false
  },
  dueDate: {
    type: Date,
    default: null
  },
  isFullRepayment: {
    type: Boolean,
    default: false
  },
  paidInstallment: {
    type: Number,
    default: 0
  },
  isLoanForeclosed: {
    type: Boolean,
    default: false
  },
  isDefaultOnLoan: {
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

const LendingAgreement = mongoose.model('LendingAgreement', LendingAgreementSchema)
export default LendingAgreement