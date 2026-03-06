import {
  IListEvent,
} from "../types/event"
import EventModel from "../models/event"

const listEvent = async (data: IListEvent) => {
  try {
    // Declare variable for query
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    let query: any = {}

    if (data.subEvent) {
      query.subEvent = { $regex: data.subEvent, $options: 'i' }
    }

    const count = await EventModel.aggregate(
      [
        {
          $match: query
        },
        {
          $lookup: {
            from: 'features',
            localField: 'feature',
            foreignField: '_id',
            as: 'feature'
          }
        },
        {
          $unwind: '$feature'
        },
        {
          $match: { 'feature.name': data.feature }
        },
        {
          $count: "total"
        }
      ]
    )
    // Query list of Event in EventModel
    const result = await EventModel.aggregate(
      [
        {
          $match: query
        },
        {
          $lookup: {
            from: 'features',
            localField: 'feature',
            foreignField: '_id',
            as: 'feature'
          }
        },
        {
          $unwind: '$feature'
        },
        {
          $match: { 'feature.name': data.feature }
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
            _id: 1,
            eventName: 1,
            subEvent: 1
          }
        },
      ]
    )

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listEvent,
}
