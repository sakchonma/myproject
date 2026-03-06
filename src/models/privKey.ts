import mongoose from "mongoose"
const { Schema } = mongoose

const PriveKeySchema = new Schema({
  address: String,
  hash: String,
  ID: Number,
  status: Boolean,
  updatedAt: {
    type: Date,
    default: Date.now,
  },
})

const PrivKey = mongoose.model("PrivKey", PriveKeySchema)
export default PrivKey
