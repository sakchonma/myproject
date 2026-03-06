import mongoose from "mongoose"
const { Schema } = mongoose

const TagSchema = new Schema({
    name: {
        type: String,
        default: null
    },
    active: {
        type: Boolean,
        default: false
    },
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    createdByBlogTemp: {
        type: Schema.Types.ObjectId,
        ref: "BlogTemp",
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

const Tag = mongoose.model('Tag', TagSchema)
export default Tag