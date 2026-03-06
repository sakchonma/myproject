import mongoose from "mongoose"
const { Schema } = mongoose
import { SOCIALTYPE } from '../consts/blog'

const BlogShareSchema = new Schema({
  profile: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
  ipAddress: [{
    type: String,
    default: null
  }],
  blog: {
    type: Schema.Types.ObjectId,
    ref: 'Blog'
  },
  social: {
    type: String,
    default: SOCIALTYPE[0],
    enum: SOCIALTYPE,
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

const BlogShare = mongoose.model('BlogShare', BlogShareSchema)
export default BlogShare