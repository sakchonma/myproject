import mongoose from "mongoose"
const { Schema } = mongoose

const BlogFollowSchema = new Schema({
  profileOwnerBlog: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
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

const BlogFollow = mongoose.model('BlogFollow', BlogFollowSchema)
export default BlogFollow