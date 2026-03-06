import LendingNegotiationModel from "../../../models/lendingNegotiation"
import LendingCollateralModel from "../../../models/lendingCollateral"
import {
  ICreateNegotiation,
  IAcceptOfferNegotiation,
  IRejectOfferNegotiation,
  IListNegotiation
} from "../../../types/lending"
import { LIMIT_TIME } from "../../../consts/lending"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createNegotiation = async (data: ICreateNegotiation) => {
  try {

    const { userId, to, collateral } = data;
    const foundCollateral = await LendingCollateralModel.findOne({
      _id: ObjectId(collateral),
      active: true,
      isCollateral: false
    })
      .select({ _id: 1, creator: 1 })
      .lean()
    if (!foundCollateral) {
      throw `The collateral is not found!.`
    }

    // Consolidate negotiation data into a single object
    const negotiationData = {
      creator: data.userId,
      collateral: data.collateral,
      loanPrincipal: data.loanPrincipal,
      payment: {
        loanTerm: data.payment.loanTerm,
        paymentFrequency: data.payment.paymentFrequency,
        apr: data.payment.apr,
        loanExtensionTime: 0
      },
      from: data.userId,
      to: data.to,
      isAccept: false,
      isReject: false
    };

    // Search for existing negotiation based on criteria
    let existingNegotiation = await LendingNegotiationModel.aggregate([
      {
        $match: {
          collateral: ObjectId(collateral),
          $or: [
            { from: ObjectId(userId), to: ObjectId(to) },
            { from: ObjectId(to), to: ObjectId(userId) }
          ]
        }
      },
      {
        $project: {
          _id: 0,
          collateral: "$_id",
          creator: "$creator",
          payment: '$payment',
          isReject: '$isReject',
          createdAt: { $toLong: "$createdAt" }
        }
      },
      { $sort: { createdAt: -1 } },
      { $limit: 1 }
    ]);

    // Check if an existing negotiation is found
    if (existingNegotiation.length > 0 && !existingNegotiation[0].isReject) {
      // Extract creation time of the existing negotiation
      const createdAtTimestamp = existingNegotiation[0].createdAt;
      const currentTime = new Date().getTime();
      const isWithin24Hours = currentTime > (createdAtTimestamp + LIMIT_TIME);

      // If existing negotiation is older than 24 hours, update creator field
      if (!isWithin24Hours) {
        negotiationData.creator = existingNegotiation[0].creator;
        negotiationData.payment.loanExtensionTime = existingNegotiation[0].payment.loanExtensionTime || 0
      }
    }

    if (foundCollateral.creator.toString() !== data.userId.toString()) {
      negotiationData.payment.loanExtensionTime = data.payment.loanExtensionTime
    }

    // Create a new negotiation document
    await LendingNegotiationModel.create(negotiationData);

    return {
      data: {
        message: `The negotiation created was successful.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const acceptOfferNegotiation = async (data: IAcceptOfferNegotiation) => {
  try {
    const foundNegotiation = await LendingNegotiationModel.findOne({ _id: data.negotiation }).select({ _id: 1, collateral: 1 }).lean()

    // If the negotiation is not found, throw an error
    if (!foundNegotiation) {
      throw `The negotiation is not found.`
    }

    const foundCollateral = await LendingCollateralModel.findOne({ _id: foundNegotiation.collateral }).select({ _id: 1, isCollateral: 1, active: 1 }).lean()

    if (foundCollateral.isCollateral == true || foundCollateral.active == false) {
      throw `The collateral is not found!.`
    }

    // Update the specified negotiation's 'isAccept' field
    await LendingNegotiationModel.findOneAndUpdate({
      _id: data.negotiation
    }, {
      isAccept: true
    })

    // Return a success message
    return {
      data: {
        message: `Accept the offer successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const rejectOfferNegotiation = async (data: IRejectOfferNegotiation) => {
  try {
    const foundNegotiation = await LendingNegotiationModel.findOne({ _id: data.negotiation }).select({ _id: 1, collateral: 1, isAccept: 1 }).lean()

    // If the negotiation is not found, throw an error
    if (!foundNegotiation) {
      throw `The negotiation is not found.`
    }

    if (foundNegotiation.isAccept === true) {
      throw `Can't reject negotiation.`
    }

    const foundCollateral = await LendingCollateralModel.findOne({ _id: foundNegotiation.collateral }).select({ _id: 1, isCollateral: 1, active: 1 }).lean()

    if (foundCollateral.isCollateral == true || foundCollateral.active == false) {
      throw `The collateral is not found!.`
    }

    // Update the specified negotiation's 'isReject' field
    await LendingNegotiationModel.findOneAndUpdate({
      _id: data.negotiation
    }, {
      isReject: true
    })

    // Return a success message
    return {
      data: {
        message: `Reject the offer successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const listNegotiation = async (data: IListNegotiation) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"offer.' + data.sort + '": 1 }') : { 'offer.createdAt': 1 }

    // For createdAt + LIMIT_TIME > currentTime
    const dateTime = new Date().getTime() - LIMIT_TIME
    const dateTimeDecreaseLimit = new Date(dateTime)
    // Build the initial query object
    let query: any = {
      $or: [{
        from: data.userId
      }, {
        to: data.userId
      }],
      collateral: ObjectId(data.collateral),
      createdAt: { $gte: dateTimeDecreaseLimit }
    }

    // Aggregate query
    let aggregate = await LendingNegotiationModel.aggregate([
      {
        $match: query
      },
      {
        $addFields: {
          fromToKey: {
            $cond: [
              { $lt: ['$from', '$to'] },
              { $concat: [{ $toString: '$from' }, '_', { $toString: '$to' }] },
              { $concat: [{ $toString: '$to' }, '_', { $toString: '$from' }] }
            ]
          }
        }
      },
      {
        $group: {
          _id: {
            collateral: "$collateral",
            fromToKey: '$fromToKey'
          },
          lastDoc: { $last: '$$ROOT' },
        }
      },
      { $replaceRoot: { newRoot: "$lastDoc" } },
      {
        $match: {
          isAgreement: false
        }
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "from",
          "foreignField": "_id",
          "as": "from"
        }
      },
      { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "lendingcollaterals",
          "localField": "collateral",
          "foreignField": "_id",
          "pipeline": [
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
                "as": "borrower"
              },
            },
            { "$unwind": { "path": "$borrower", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "collateral"
        }
      },
      { "$unwind": { "path": "$collateral", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "to",
          "foreignField": "_id",
          "as": "to"
        },
      },
      { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
      {
        $project:
        {
          _id: 0,
          negotiation: "$_id",
          loanPrincipal: "$loanPrincipal",
          isLoan: {
            $cond: {
              if: { $eq: ["$collateral.borrower._id", data.userId] },
              then: true,
              else: false
            }
          },
          currency: {
            id: "$collateral.currency._id",
            name: { $ifNull: ["$collateral.currency.symbol", null] },
            image: { $ifNull: ["$collateral.currency.image", null] },
            address: { $ifNull: ["$collateral.currency.addressCoin", null] }
          },
          from: {
            id: "$from._id",
            name: "$from.name",
            address: "$from.address"
          },
          to: {
            id: "$to._id",
            name: "$to.name",
            address: "$to.address"
          },
          isCreator: {
            $cond: {
              if: { $eq: ["$creator", data.userId] },
              then: true,
              else: false
            }
          },
          isReject: "$isReject",
          isAccept: "$isAccept",
          payment: {
            loanTerm: "$payment.loanTerm",
            paymentFrequency: "$payment.paymentFrequency",
            apr: "$payment.apr",
            loanExtensionTime: "$payment.loanExtensionTime",
          },
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" },
        }
      },
      {
        '$facet': {
          count: [{ $count: "total" }],
          result: [
            {
              $sort: sort
            },
            {
              $skip: skip
            },
            {
              $limit: limit
            },
          ]
        }
      }
    ])

    // Return the result
    return {
      count: aggregate[0].count.length > 0 ? aggregate[0].count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: aggregate[0].result.length > 0 ? aggregate[0].result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createNegotiation,
  acceptOfferNegotiation,
  rejectOfferNegotiation,
  listNegotiation
}