import mongoose from "mongoose"
const { Schema } = mongoose

const ProductSchema = new Schema({
  avgPerformance: {
    type: Number,
    default: 1
  },
  avgAccessibility: {
    type: Number,
    default: 1
  },
  avgBestpractices: {
    type: Number,
    default: 1
  },
  avgSeo: {
    type: Number,
    default: 1
  },
  avgPwa: {
    type: Number,
    default: 1
  },
  maxPerformance: {
    type: Number,
    default: 1
  },
  maxAccessibility: {
    type: Number,
    default: 1
  },
  maxBestpractices: {
    type: Number,
    default: 1
  },
  maxSeo: {
    type: Number,
    default: 1
  },
  maxPwa: {
    type: Number,
    default: 1
  },
  performancePoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0,
    },
  }],
  accessibilityPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0,
    },
  }],
  bestpracticesPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0,
    },
  }],
  seoPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0,
    },
  }],
  pwaPoints: [{
    point: {
      type: Number,
      default: 0
    },
    value: {
      type: Number,
      default: 0,
    },
  }],
  totalAccount: {
    type: Number,
    default: 1
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

const Product = mongoose.model('Product', ProductSchema)
export default Product