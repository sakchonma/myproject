import mongoose from "mongoose"
const { Schema } = mongoose

const EventSchema = new Schema({
  eventName: {
    type: String,
    default: null
  },
  subEvent: {
    type: String,
    default: null
  },
  feature: {
    type: Schema.Types.ObjectId,
    ref: 'Feature'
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

const Event = mongoose.model('Event', EventSchema)
export default Event
