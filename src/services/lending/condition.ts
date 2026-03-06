import LendingConditionModel from "../../models/lendingCondition"
import {
  IDetailCondition
} from "../../types/lending"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const detailCondition = async (data: IDetailCondition) => {
  try {

    // Aggregate query
    let result = await LendingConditionModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.condition),
          isDelete: false,
          active: true
        }
      },
      {
        "$lookup":
        {
          "from": "chains",
          "localField": "chain",
          "foreignField": "_id",
          "as": "chain"
        },
      },
      { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "currency",
          "foreignField": "_id",
          "as": "currency"
        },
      },
      { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "creator",
          "foreignField": "_id",
          "as": "creator"
        },
      },
      { "$unwind": { "path": "$creator", "preserveNullAndEmptyArrays": true } },
      {
        $project:
        {
          _id: 0,
          condition: "$_id",
          chain: {
            id: "$chain._id",
            name: { $ifNull: ["$chain.name", null] },
            image: { $ifNull: ["$chain.image", null] },
          },
          creator: {
            id: "$creator._id",
            name: "$creator.name",
            image: "$creator.image",
          },
          currency: {
            id: "$currency._id",
            name: { $ifNull: ["$currency.symbol", null] },
            image: { $ifNull: ["$currency.image", null] },
          },
          minAmount: "$minAmount",
          maxAmount: "$maxAmount",
          payment: "$payment",
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
      }
    ])

    if (result.length == 0) {
      throw `The condition is not found!. Please try again.`
    }
    // Return the result
    return {
      data: result[0],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  detailCondition
}
