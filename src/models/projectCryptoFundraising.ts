import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectCryptoFundraisingSchema = new Schema({
  indexPage: Number,

  no: Number,
  name: String,
  round: String,
  href: String,
  imageLogo: String,
  projectDate: String,

  symbol: String,
  descriptionProject: String,
  websiteProject: String,

  categoryProject: [{
    type: String
  }],
  community: [{
    app: {
      type: String
    },
    link: {
      type: String
    }
  }],

  raised: [{
    raised: String,
    amount: Number,
    amountString: String,
    typeRaised: String,
    roundValuation: Number,
    roundValuationString: String,
    detailUrl: String,
    investorLead: [{
      name: String,
      image: String,
    }],
    investorTeam: [{
      name: String,
      image: String,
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

const ProjectCryptoFundraising = mongoose.model('ProjectCryptoFundraising', ProjectCryptoFundraisingSchema)
export default ProjectCryptoFundraising