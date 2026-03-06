import mongoose from "mongoose"
const { Schema } = mongoose

const BlogLikeSchema = new Schema({
  profile: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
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

const BlogLike = mongoose.model('BlogLike', BlogLikeSchema)
export default BlogLike