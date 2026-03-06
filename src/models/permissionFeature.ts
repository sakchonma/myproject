import mongoose from "mongoose"

const {Schema} = mongoose

const PermissionFeatureSchema = new Schema({
  feature: {
    type: String,
    default: null
  },
  active: {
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

const PermissionFeature = mongoose.model('PermissionFeature', PermissionFeatureSchema)
export default PermissionFeature
