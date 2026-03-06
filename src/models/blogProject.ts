import mongoose from "mongoose"
const { Schema } = mongoose
import {
  TAGS
} from "../consts/project"

const BlogProjectSchema = new Schema({
  index: {
    type: Number,
    default: -1
  },
  imageUrl: String,
  title: String,
  tags: [{
    type: String,
    default: TAGS[0],
    enum: TAGS,
  }],
  detail: String,
  active: {
    type: Boolean,
    default: false,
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

const BlogProject = mongoose.model('BlogProject', BlogProjectSchema)
export default BlogProject