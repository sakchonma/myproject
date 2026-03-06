import mongoose from "mongoose"
const { Schema } = mongoose

const NotificationSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile',
    default: null
  },
  feature: {
    type: Schema.Types.ObjectId,
    ref: 'Feature',
    default: null
  },
  featureId: {
    type: Schema.Types.ObjectId,
    default: null
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    default: null
  },
  message: {
    type: String,
    default: null
  },
  image: {
    type: String,
    default: null
  },
  url: {
    type: String,
    default: null
  },
  isRead: {
    type: Boolean,
    default: false
  },
  statusVerify: {
    type: String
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


const Notification = mongoose.model('Notification', NotificationSchema)
export default Notification