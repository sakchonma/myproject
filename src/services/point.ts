import PointModel from "../models/point"
import {
  IListPointHistory,
} from "../types/point"
import { prepareQuery } from "../helpers/query"


const listPointHistory = async (data: IListPointHistory) => {
  try {
    let query: any = {}
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }

    query.profile = data.userId

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const search = data.search ? {
      $match: { 'event.eventName': { '$regex': await prepareQuery(data.search), '$options': 'i' } }
    } : { $match: {} }

    const result = await PointModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "pointmultipliers",
          "localField": "event",
          "foreignField": "event",
          "as": "pointmultiplier"
        },
      },
      { "$unwind": { "path": "$pointmultiplier", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        },
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "pointhistories",
          "localField": "_id",
          "foreignField": "point",
          "as": "pointhistory"
        },
      },
      { "$unwind": { "path": "$pointhistory", "preserveNullAndEmptyArrays": true } },
      {
        ...search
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
      {
        $project: {
          _id: "$_id",
          event: {
            _id: "$event._id",
            eventName: "$event.eventName",
            subEvent: "$event.subEvent",
          },
          quantityPoint: "$quantityPoint",
          sumPoint: { $multiply: ['$quantityPoint', '$pointmultiplier.multiplier'] },
          expire: { $toLong: "$pointhistory.expire" },
          createdAt: { $toLong: "$createdAt" },
        }
      }
    ])

    return {
      count: result.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  listPointHistory,
}