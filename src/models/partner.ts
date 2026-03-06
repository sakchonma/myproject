import mongoose from "mongoose"
const { Schema } = mongoose

const PartnerSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  tempPartner: {
    type: Schema.Types.ObjectId,
    ref: 'TempPartner'
  },
  index: {
    type: Number,
    default: 0
  },
  name: String,
  image: String,
  logo: String,
  urlContract: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const Partner = mongoose.model('Partner', PartnerSchema)
export default Partner