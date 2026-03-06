
import StableCoinModel from "../../models/stableCoin"
import FeatureModel from "../../models/feature"
import {
  IListMarketPlaceMultiChain,
} from "../../types/marketplaceHistory"
import {
  FEATURE,
} from "../../consts/feature"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listMarketPlaceMultiChain = async (data: IListMarketPlaceMultiChain) => {
  try {
    const feature = await FeatureModel.findOne({ name: FEATURE[0] }).select({ _id: 1 }).lean()
    const dataChainIds = data.chain.map(chainId => ObjectId(chainId));
    const dataStableCoin = await StableCoinModel.aggregate([
      {
        $match: {
          chain: { $in: dataChainIds },
          feature: feature._id
        }
      },
      {
        $group: {
          _id: "$symbol",
          currencyName: { $first: "$currencyName" },
          image: { $first: "$image" },
          createdAt: { $first: "$createdAt" }
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        $project: {
          _id: 0,
          symbol: "$_id",
          currencyName: 1,
          image: 1
        }
      }
    ]);

    return {
      data: dataStableCoin
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listMarketPlaceMultiChain
}