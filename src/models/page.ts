import mongoose from "mongoose"
const { Schema } = mongoose

const PageSchema = new Schema({
  seoMetaTag: {
    type: Schema.Types.ObjectId,
    ref: 'SeoMetaTag'
  },
  name: {
    type: String,
    default: null
  },
  url: {
    type: String,
    default: null
  },
  type: {
    type: String,
    default: null
  },
  active: {
    type: Boolean,
    default: true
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

const Page = mongoose.model('Page', PageSchema)
export default Page