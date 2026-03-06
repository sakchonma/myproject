import mongoose from "mongoose"
const { Schema } = mongoose

const OpenApiUserSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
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

const OpenApiUser = mongoose.model('OpenApiUser', OpenApiUserSchema)
export default OpenApiUser
