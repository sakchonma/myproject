import mongoose from "mongoose"
import {
  STATUSAPPROVE
} from "../consts/project"
const { Schema } = mongoose

const TempPartnerSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  projectTemp: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTemp'
  },
  partner: {
    type: Schema.Types.ObjectId,
    ref: 'Partner'
  },
  wantDelete: {
    type: Boolean,
    default: false
  },
  index: {
    type: Number,
    default: 0
  },
  name: String,
  image: String,
  logo: String,
  urlContract: String,
  statusApprove: {
    type: String,
    default: STATUSAPPROVE[0],
    enum: STATUSAPPROVE,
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

const TempPartner = mongoose.model('TempPartner', TempPartnerSchema)
export default TempPartner