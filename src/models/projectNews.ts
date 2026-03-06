import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectNewsSchema = new Schema({
  Project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  image: String,
  description: String,
  url: String,
  active: {
    type: Boolean,
    default: true,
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

const ProjectNews = mongoose.model('ProjectNews', ProjectNewsSchema)
export default ProjectNews