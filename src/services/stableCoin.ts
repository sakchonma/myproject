import {
  IGetStableCoinByChain
} from "../types/stableCoin"
import StableCoinModel from "../models/stableCoin"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const getStableCoinByChain = async (data: IGetStableCoinByChain) => {
  try {
    const stableCoinInfo = await StableCoinModel.aggregate(
      [
        {
          $match: {
            chain: ObjectId(data.chain),
          }
        },
        {
          "$lookup":
          {
            "from": "chains",
            "localField": "chain",
            "foreignField": "_id",
            "as": "chain"
          }
        },
        { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 1,
            symbol: 1,
            currencyName: 1,
            isStablecoin: 1,
            addressCoin: 1,
            image: 1,
            chainName: "$chain.name",
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" }
          }
        }
      ]
    )

    return {
      data: stableCoinInfo ? stableCoinInfo : []
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  getStableCoinByChain,
}
