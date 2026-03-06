import mongoose from "mongoose"
const { Schema } = mongoose

const ChainListSchema = new Schema({
	networkName: {
		type: String,
		default: null
	},
	rpcUrl: {
		type: String,
		default: null
	},
	currencySymbol: {
		type: String,
		default: null
	},
	blockExplorerUrl: {
		type: String,
		default: null
	},
	chain: {
		type: Schema.Types.ObjectId,
		ref: 'Chain'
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

const ChainList = mongoose.model('ChainList', ChainListSchema)
export default ChainList
