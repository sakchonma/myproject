import mongoose from "mongoose"
const { Schema } = mongoose

const BlogSchema = new Schema({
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
    view: {
        type: Number,
        default: 0
    },
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    blogTemp: {
        type: Schema.Types.ObjectId,
        ref: 'BlogTemp'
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
    statusBlog: {
        type: String,
        default: 'Normal'
    },
    shortBody: {
        type: String,
        default: null
    },
    isDelete: {
        type: Boolean,
        default: false
    },
    isBan: {
        type: Boolean,
        default: false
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
    representative: {
        type: Schema.Types.ObjectId,
        ref: 'Profile',
        default: null
    },
    isPublish: {
        type: Boolean,
        default: false
    },
    blogContractId: {
        type: String,
        default: null
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    publishedAt: {
        type: Date,
        default: null
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
})

const Blog = mongoose.model('Blog', BlogSchema)
export default Blog
