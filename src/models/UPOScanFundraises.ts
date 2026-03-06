import mongoose from "mongoose"
const { Schema } = mongoose

const UPOScanFundraisesSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'UPOScanProject'
  },
  name: {
    type: String,
  },
  announce_date: {
    type: Date,
    default: Date.now
  },
  raise_amount: {
    type: String,
  },
  valuation: {
    type: String,
  },
  source: {
    type: String,
  },
  backers: [{
    name: {
      type: String,
    },
    slug: {
      type: String,
    },
    logo: {
      type: String,
    },
    current_roi: [{
      percent: {
        type: Number,
      },
      x: {
        type: Number,
      },
    }],
    investment_count: {
      type: Number,
    },
  }],
  lead_backers: [{
    name: {
      type: String,
    },
    slug: {
      type: String,
    },
    logo: {
      type: String,
    },
    current_roi: [{
      percent: {
        type: Number,
      },
      x: {
        type: Number,
      },
    }],
    investment_count: {
      type: Number,
    },
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
})

const UPOScanFundraises = mongoose.model('UPOScanFundraises', UPOScanFundraisesSchema)
export default UPOScanFundraises