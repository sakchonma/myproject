import mongoose from "mongoose"
const { Schema } = mongoose

const pageSpeedInsightSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  captchaResult: String,
  kind: String,
  web: String, //id from pagespeed api
  loadingExperience: Object,
  originLoadingExperience: Object,
  lighthouseResult: Object,
  analysisUTCTimestamp: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

const pageSpeedInsight = mongoose.model('pageSpeedInsight', pageSpeedInsightSchema)
export default pageSpeedInsight