import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectHighlightSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  index: {
    type: Number,
    default: 0
  },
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
  },
})

const ProjectHighlight = mongoose.model('ProjectHighlight', ProjectHighlightSchema)
export default ProjectHighlight