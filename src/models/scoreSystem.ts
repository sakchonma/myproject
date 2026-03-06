import mongoose from "mongoose"
const { Schema } = mongoose

const ScoreSystemSchema = new Schema({
  projectTemp: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTemp'
  },
  //paper
  paper_tokenomis: {
    type: Number,
    default: 0
  },
  paper_introduction: {
    type: Number,
    default: 0
  },
  paper_team: {
    type: Number,
    default: 0
  },
  paper_roadmap: {
    type: Number,
    default: 0
  },
  //roadmap
  roadmap_period: {
    type: Number,
    default: 0
  },
  roadmap_detail: {
    type: Number,
    default: 0
  },
  roadmap_suitability: {
    type: Number,
    default: 0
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

const ScoreSystem = mongoose.model('ScoreSystem', ScoreSystemSchema)
export default ScoreSystem