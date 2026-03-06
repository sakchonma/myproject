import mongoose from "mongoose"
const { Schema } = mongoose

const OpenApiKeySchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  feature: [{
    type: Schema.Types.ObjectId,
    ref: 'Feature'
  }],
  key: {
    type: String,
    default: null
  },
  limitPerSecond: {
    type: Number,
    default: 10
  },
  type: {
    type: Number,
    default: 0
  },
  callBack: {
    type: String,
    default: null
  },
  expired: {
    type: Date,
    default: Date.now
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

const OpenApiKey = mongoose.model('OpenApiKey', OpenApiKeySchema)
export default OpenApiKey
