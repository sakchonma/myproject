import mongoose from "mongoose"
const { Schema } = mongoose

const BlogTempSchema = new Schema({
    title: {
        type: String,
        default: null
    },
    body: {
        type: String,
        default: null
    },
    type: [{
        type: String,
        default: null
    }],
    active: {
        type: Boolean,
        default: false
    },
    countChar: {
        type: Number,
        default: 0
    },
    statusApprove: {
        type: String,
        default: null
    },
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    blog: {
        type: Schema.Types.ObjectId,
        ref: 'Blog'
    },
    isDelete: {
        type: Boolean,
        default: false
    },
    isBan: {
        type: Boolean,
        default: false
    },
    tag: [{
        type: Schema.Types.ObjectId,
        ref: 'Tag'
    }],
    image: {
        type: String,
        default: null
    },
    shortDescription: {
        type: String,
        default: null
    },
    shortBody: {
        type: String,
        default: null
    },
    isHighlight: {
        type: Boolean,
        default: false
    },
    isPaidType: {
        type: Boolean,
        default: false
    },
    blogPrice: {
        type: Number,
        default: 0
    },
    editedBy: {
        type: Schema.Types.ObjectId,
        ref: 'Profile',
        default: null
    },
    representative: {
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
    }
})

const BlogTemp = mongoose.model('BlogTemp', BlogTempSchema)
export default BlogTemp
