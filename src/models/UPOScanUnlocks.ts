import mongoose from "mongoose"
const { Schema } = mongoose

const UPOScanUnlocksSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'UPOScanProject'
  },
  past: [{
    tokenomics_round: {
      type: String,
    },
    is_daily: {
      type: String,
    },
    start_date: {
      type: Date
    },
    end_date: {
      type: Date
    },
    days: {
      type: String
    },
    percent: {
      type: Number
    },
    token_value: {
      type: String,
    },
    tokens: {
      type: String,
    },
  }],
  future: [{
    tokenomics_round: {
      type: String,
    },
    is_daily: {
      type: String,
    },
    start_date: {
      type: Date
    },
    end_date: {
      type: Date
    },
    days: {
      type: String
    },
    percent: {
      type: Number
    },
    token_value: {
      type: String,
    },
    tokens: {
      type: String,
    },
  }],


  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

const UPOScanUnlocks = mongoose.model('UPOScanUnlocks', UPOScanUnlocksSchema)
export default UPOScanUnlocks