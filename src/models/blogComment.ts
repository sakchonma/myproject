import mongoose from "mongoose"
const { Schema } = mongoose

const BlogCommentSchema = new Schema({
    blog: {
        type: Schema.Types.ObjectId,
        ref: 'Blog'
    },
    like: [{
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    }],
    dislike: [{
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    }],
    likeCount: {
        type: Number,
        default: 0
    },
    dislikeCount: {
        type: Number,
        default: 0
    },
    report: [{
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    }],
    reportCount: {
        type: Number,
        default: 0
    },
    comment: {
        type: String,
        default: null
    },
    profile: {
        type: Schema.Types.ObjectId,
        ref: 'Profile'
    },
    active: {
        type: Boolean,
        default: false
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

const BlogComment = mongoose.model('BlogComment', BlogCommentSchema)
export default BlogComment
