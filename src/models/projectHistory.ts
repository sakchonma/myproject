import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectHistorySchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  projectTemp: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTemp'
  },
  action: String,
  tempPartner: {
    type: Schema.Types.ObjectId,
    ref: 'TempPartner'
  },
  tempRoadmap: {
    type: Schema.Types.ObjectId,
    ref: 'TempRoadmap'
  },
  tempArticle: {
    type: Schema.Types.ObjectId,
    ref: 'TempArticle'
  },
  banner: {
    type: Schema.Types.ObjectId,
    ref: 'Banner'
  },
  text: String,
  status: String,
  event: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const ProjectHistory = mongoose.model('ProjectHistory', ProjectHistorySchema)
export default ProjectHistory