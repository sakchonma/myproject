import NotificationModel from "../models/notification"
import {
  IListNotification,
  IUpdateNotification,
  IListPreviousNotification,
  IListTodayNotification
} from "../types/notification"

const listNotification = async (data: IListNotification) => {
  try {
    let query = {
      profile: data.userId
    }

    const skip = data.page <= 1 ? 0 : ((data.page - 1) * data.limit)

    const count: number = await NotificationModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: data.page,
        limit: data.limit,
        data: [],
      }
    }

    let queryResult: any = [
      {
        $match: {
          ...query
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        "$lookup":
        {
          "from": "features",
          "localField": "feature",
          "foreignField": "_id",
          "as": "feature"
        }
      },
      { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          feature: {
            id: "$feature._id",
            name: "$feature.name"
          },
          featureId: "$featureId",
          image: "$image",
          profileId: "$profile",
          message: "$message",
          isRead: "$isRead",
          url: "$url",
          createdAt: {
            $toLong: "$createdAt"
          }
        }
      },
    ]

    if (data.page > 0) {
      queryResult = [
        ...queryResult,
        {
          $skip: skip
        },
        {
          $limit: data.limit
        },
      ]
    }
    const result = await NotificationModel.aggregate(queryResult)

    return {
      count: count,
      current: data.page,
      limit: data.limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateNotification = async (data: IUpdateNotification) => {
  try {

    const updateResult = await NotificationModel.findOneAndUpdate({
      _id: data.notificationId,
      profile: data.userId
    }, {
      isRead: data.isRead,
      updatedAt: new Date().getTime()
    }, {
      new: true
    })

    if (!updateResult) {
      throw `Can't found your notification.`
    }

    return {
      data: {
        message: "Notification has been read."
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listPreviousNotification = async (data: IListPreviousNotification) => {
  try {

    const skip = data.page <= 1 ? 0 : ((data.page - 1) * data.limit)

    const dateToday = new Date()
    dateToday.setHours(0, 0, 0, 0);

    let query = {
      profile: data.userId,
      createdAt: {
        $lte: dateToday
      }
    }

    const count: number = await NotificationModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: data.page,
        limit: data.limit,
        data: [],
      }
    }


    let queryResult: any = [
      {
        $match: {
          ...query
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        "$lookup":
        {
          "from": "features",
          "localField": "feature",
          "foreignField": "_id",
          "as": "feature"
        }
      },
      { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          feature: {
            id: "$feature._id",
            name: "$feature.name"
          },
          featureId: "$featureId",
          image: "$image",
          profileId: "$profile",
          message: "$message",
          isRead: "$isRead",
          url: "$url",
          createdAt: {
            $toLong: "$createdAt"
          }
        }
      },
    ]

    if (data.page > 0) {
      queryResult = [
        ...queryResult,
        {
          $skip: skip
        },
        {
          $limit: data.limit
        },
      ]
    }
    const result = await NotificationModel.aggregate(queryResult)

    return {
      count: count,
      current: data.page,
      limit: data.limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listTodayNotification = async (data: IListTodayNotification) => {
  try {

    const dateToday = new Date()
    dateToday.setHours(0, 0, 0, 0);

    let query = {
      profile: data.userId,
      createdAt: {
        $gt: dateToday
      }
    }

    const result = await NotificationModel.aggregate([
      {
        $match: {
          ...query
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        "$lookup":
        {
          "from": "features",
          "localField": "feature",
          "foreignField": "_id",
          "as": "feature"
        }
      },
      { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          id: '$_id',
          feature: {
            id: "$feature._id",
            name: "$feature.name"
          },
          featureId: "$featureId",
          image: "$image",
          profileId: "$profile",
          message: "$message",
          isRead: "$isRead",
          url: "$url",
          createdAt: {
            $toLong: "$createdAt"
          }
        }
      },
    ])

    return {
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listNotification,
  updateNotification,
  listPreviousNotification,
  listTodayNotification
}