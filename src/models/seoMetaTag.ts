import mongoose from "mongoose"
const { Schema } = mongoose

const SeoMetaTagSchema = new Schema({
  titleTag: {
    type: String,
    default: null
  },
  metaDescription: {
    type: String,
    default: null
  },
  keyword: {
    type: String,
    default: null
  },
  metaRobots: {
    type: String,
    default: null
  },
  altImage: {
    type: String,
    default: null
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

const SeoMetaTag = mongoose.model('SeoMetaTag', SeoMetaTagSchema)
export default SeoMetaTag