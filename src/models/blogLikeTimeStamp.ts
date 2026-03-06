import mongoose from "mongoose"
const { Schema } = mongoose

const BlogLikeTimeStampSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  blog: {
    type: Schema.Types.ObjectId,
    ref: 'Blog'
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

const BlogLikeTimeStamp = mongoose.model('BlogLikeTimeStamp', BlogLikeTimeStampSchema)
export default BlogLikeTimeStamp