import LootBoxTestnetModel from "../../../models/lootBoxTestnet"
import { SC_STATUS_FILTER } from "../../../consts/lootBox"
import {
  IListLootboxProject,
  IQueryLootboxProject,
} from "../../../types/lootBox"
import { prepareQuery } from "../../../helpers/query"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listLootboxProject = async (data: IListLootboxProject) => {
  try {
    let query: IQueryLootboxProject = {}
    const page: number = data && data.page ? data.page : 0
    const limit: number = data && data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = { createdAt: -1 }

    if (data.scStatus && !SC_STATUS_FILTER.includes(data.scStatus)) {
      throw `scStatus is invalid`
    }

    if (
      data &&
      data.nameLootBox
    ) {
      query.name = { '$regex': await prepareQuery(data.nameLootBox), '$options': 'i' }
    }

    query.profile = ObjectId(data.userId.toString())

    const count: number = await LootBoxTestnetModel.countDocuments(query)

    const result = await LootBoxTestnetModel.aggregate([
      {
        $match: query
      },
      {
        $lookup: {
          from: 'lootboxitems',
          localField: '_id',
          foreignField: 'lootBox',
          as: 'lootboxitem',
        },
      },
      {
        $project: {
          _id: 0,
          box: {
            boxId: {
              $ifNull: ["$boxId", null]
            },
            name: {
              $ifNull: ["$name", null]
            },
            description: {
              $ifNull: ["$description.symbol", null]
            },
            image: {
              $ifNull: ["$image.symbol", null]
            },
            item: {
              $ifNull: [{ $size: "$lootboxitem" }, null]
            },
            createdAt: {
              $ifNull: [{ $toLong: "$createdAt" }, null]
            },
          }
        },
      },
      {
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
    ]);

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listLootboxProject,
}