import mongoose from "mongoose"
const { Schema } = mongoose

const UploadFolderSchema = new Schema({
  name: {
    type: String,
    default: null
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

const UploadFolder = mongoose.model('UploadFolder', UploadFolderSchema)
export default UploadFolder
