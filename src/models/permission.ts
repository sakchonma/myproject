import mongoose from "mongoose"
const { Schema } = mongoose
import { PERMISSIONSTATUS } from "../consts/permission"

const PermissionSchema = new Schema({
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    representative: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    feature: {
        type: String,
        default: null
    },
    status: {
        type: String,
        default: PERMISSIONSTATUS[0]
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

const Permission = mongoose.model('Permission', PermissionSchema)
export default Permission
