import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectViewSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  ipAddress: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const ProjectView = mongoose.model('ProjectView', ProjectViewSchema)
export default ProjectView