import mongoose from "mongoose"
const { Schema } = mongoose
import { STATUS_VERIFY } from "../consts/projectClaim"

const ProjectClaimSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'project'
  },
  hashKeyOwner: String,
  email: String,
  statusClaim: {
    type: Boolean,
    default: false
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile',
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  statusVerify: {
    type: String,
    default: STATUS_VERIFY[3],
    enum: STATUS_VERIFY
  },
  updatedBy: {
    type: String,
    default: null
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile',
    default: null
  },
  name: {
    type: String,
    default: null
  },
  linkIn: {
    type: String,
    default: null
  },
  webProject: {
    type: String,
    default: null
  },
  imageKyc: {
    type: String,
    default: null
  },
  verifyCodeId: {
    type: Schema.Types.ObjectId,
    ref: 'ProfileVerifyCode',
    default: null
  }
})


const ProjectClaim = mongoose.model('ProjectClaim', ProjectClaimSchema)
export default ProjectClaim