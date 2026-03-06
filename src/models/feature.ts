import mongoose from "mongoose"
const { Schema } = mongoose

const FeatureSchema = new Schema({
  name: {
    type: String,
    default: null
  },
  isOpenApi: {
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

const Feature = mongoose.model('Feature', FeatureSchema)
export default Feature