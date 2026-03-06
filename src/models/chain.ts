import mongoose from "mongoose"
const { Schema } = mongoose

const ChainSchema = new Schema({
	chainId: {
		type: Number,
		default: null
	},
	image: {
		type: String,
		default: null
	},
	name: {
		type: String,
		default: null
	},
	active: {
		type: Boolean,
		default: true
	},
	defaultUPO: {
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

const Chain = mongoose.model('Chain', ChainSchema)
export default Chain
