import mongoose from "mongoose"
const { Schema } = mongoose

const UPOScanVestingScheduleSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'UPOScanProject'
  },
  labels: [{
    type: String,
  }],
  datasets: [{
    label: {
      type: String,
    },
    bg_color: {
      type: String,
    },
    data: [{
      type: Number
    }],
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

const UPOScanVestingSchedule = mongoose.model('UPOScanVestingSchedule', UPOScanVestingScheduleSchema)
export default UPOScanVestingSchedule