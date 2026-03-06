import mongoose from "mongoose"
const { Schema } = mongoose

const googleSchema = new Schema({
  totalResult: {
    type: Number,
    default: 0
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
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

const google = mongoose.model('google', googleSchema)
export default google