import {
  IListServiceCharge,
  IGetServiceCharge,
  IQueryGetServiceCharge
} from "../types/serviceCharge"
import serviceChargeModel from "../models/serviceCharge"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listServiceCharge = async (data: IListServiceCharge) => {
  try {
    // Query list of Event in EventModel
    const result = await serviceChargeModel.find({ isActive: true })
      .populate({
        path: 'event',
        match: { eventName: data.eventName },
        select: '_id eventName subEvent'
      })

    const matchingserviceCharges = result.filter(serviceCharge => serviceCharge.event !== null);

    return {
      data: matchingserviceCharges.length > 0 ? matchingserviceCharges : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getServiceCharge = async (data: IGetServiceCharge) => {
  try {

    const query: IQueryGetServiceCharge = {
      isActive: true
    }
    if (data.currency) {
      query.token = ObjectId(data.currency)
    }

    const foundServiceCharge = await serviceChargeModel.aggregate([{
      $match: query,
    }, {
      "$lookup":
      {
        "from": "features",
        "localField": "feature",
        "foreignField": "_id",
        "pipeline": [
          {
            "$match": {
              name: data.feature
            }
          }],
        "as": "feature"
      }
    },
    { "$unwind": { "path": "$feature" } }, {
      "$lookup":
      {
        "from": "events",
        "localField": "event",
        "foreignField": "_id",
        "pipeline": [
          {
            "$match": {
              eventName: data.event
            }
          }],
        "as": "event"
      }
    },
    { "$unwind": { "path": "$event" } },
    {
      $project: {
        _id: 0,
        id: "$_id",
        serviceCharge: 1,
        creatorFee: 1
      }
    }
    ])

    return {
      data: foundServiceCharge.length > 0 ? foundServiceCharge[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listServiceCharge,
  getServiceCharge
}
