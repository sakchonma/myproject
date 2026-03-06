import LendingConditionModel from "../../../models/lendingCondition"
import StableCoinModel from "../../../models/stableCoin"
import ChainModel from "../../../models/chain"
import {
  ICreateCondition,
  IUpdateCondition,
  IDeleteCondition,
  IListConditionLender,
  IDetailCondition,
  IUpdatePublishCondition
} from "../../../types/lending"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createCondition = async (data: ICreateCondition) => {
  try {

    const foundCurrency = await StableCoinModel.findOne({
      _id: data.currency,
      isActive: true
    })
      .select({ _id: 1 })
      .lean()

    if (!foundCurrency) {
      throw `The currency is not found!.`
    }

    const foundChain = await ChainModel.findOne({
      _id: data.chain
    }).
      select({ _id: 1 })
      .lean()

    if (!foundChain) {
      throw `The chain not found!`
    }

    await LendingConditionModel.create({
      creator: data.userId,
      chain: data.chain,
      currency: data.currency,
      minAmount: data.minAmount,
      maxAmount: data.maxAmount,
      payment: data.payment,
      active: false,
      isDelete: false,
      createdAt: new Date()
    })
    return {
      data: {
        message: `The created condition was successful.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateCondition = async (data: IUpdateCondition) => {

  const foundCurrency = await StableCoinModel.findOne({
    _id: data.currency,
    isActive: true
  })
    .select({ _id: 1 })
    .lean()

  if (!foundCurrency) {
    throw `The currency is not found!.`
  }

  const foundChain = await ChainModel.findOne({
    _id: data.chain
  }).
    select({ _id: 1 })
    .lean()

  if (!foundChain) {
    throw `The chain not found!`
  }
  try {
    // Check if the condition exists for the specified user
    const checkCondition = await LendingConditionModel.findOne({ _id: data.condition, isDelete: false }).select({ _id: 1, creator: 1 }).lean()


    // If the condition is not found, throw an error
    if (!checkCondition) {
      throw `The condition is not found.`
    }

    // Check permission
    if (checkCondition.creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this condition.`
    }

    // Update the specified condition's 'active' field
    await LendingConditionModel.findOneAndUpdate({
      _id: data.condition
    }, {
      creator: data.userId,
      chain: data.chain,
      currency: data.currency,
      minAmount: data.minAmount,
      maxAmount: data.maxAmount,
      payment: data.payment,
      updatedAt: new Date()
    })

    // Return a success message
    return {
      data: {
        message: `The updated condition was successful.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteCondition = async (data: IDeleteCondition) => {
  try {
    // Validate Condition
    const foundCondition = await LendingConditionModel.findOne({ _id: data.condition, isDelete: false }).select({ _id: 1, creator: 1 }).lean()
    if (!foundCondition) {
      throw `The condition is not found!. Please try again.`
    }

    // Check permission
    if (foundCondition.creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this condition.`
    }

    // Update by soft delete
    await LendingConditionModel.updateOne({
      _id: data.condition
    }, {
      isDelete: true,
      active: false,
      updatedAt: new Date()
    })

    return {
      data: {
        message: `The condition was deleted from the lending successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listCondition = async (data: IListConditionLender) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": -1 }') : { createdAt: -1 }

    // Build the initial query object
    let query: any = {}
    query.creator = data.userId
    query.isDelete = false

    // Filter minLoanAmount, maxLoanAmount
    if (data.minAmount && data.maxAmount) {
      query["$expr"] = {
        $and: [{
          $gte: [{ $toDouble: "$minAmount" }, parseFloat(data.minAmount)]
        }, {
          $lte: [{ $toDouble: "$maxAmount" }, parseFloat(data.maxAmount)]
        }]
      }
    } else if (data.minAmount) {
      query["$expr"] = {
        $gte: [{ $toDouble: "$minAmount" }, parseFloat(data.minAmount)]
      }
    } else if (data.maxAmount) {
      query["$expr"] = {
        $lte: [{ $toDouble: "$maxAmount" }, parseFloat(data.maxAmount)]
      }
    }
    const count: number = await LendingConditionModel.countDocuments(query)

    // Aggregate query
    let result = await LendingConditionModel.aggregate([
      {
        $match: query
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
        $project:
        {
          _id: 0,
          condition: "$_id",
          chain: {
            id: "$chain._id",
            name: { $ifNull: ["$chain.name", null] },
            image: { $ifNull: ["$chain.image", null] },
          },
          currency: {
            id: "$currency._id",
            name: { $ifNull: ["$currency.symbol", null] },
            image: { $ifNull: ["$currency.image", null] },
          },
          active: "$active",
          minAmount: "$minAmount",
          maxAmount: "$maxAmount",
          payment: {
            loanTerm: "$payment.loanTerm",
            paymentFrequency: "$payment.paymentFrequency",
            minApr: "$payment.minApr",
            maxApr: "$payment.maxApr",
            loanExtensionTime: "$payment.loanExtensionTime"
          },
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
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
    ])

    // Return the result
    return {
      count: count ? count : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailCondition = async (data: IDetailCondition) => {
  try {
    // Aggregate query conditionData
    const conditionData = await LendingConditionModel.aggregate([{
      $match: {
        _id: ObjectId(data.condition),
        isDelete: false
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
      $project:
      {
        _id: 0,
        condition: "$_id",
        chain: {
          id: "$chain._id",
          name: { $ifNull: ["$chain.name", null] },
          image: { $ifNull: ["$chain.image", null] },
        },
        currency: {
          id: "$currency._id",
          name: { $ifNull: ["$currency.symbol", null] },
          image: { $ifNull: ["$currency.image", null] },
        },
        active: "$active",
        note: "$note",
        minAmount: "$minAmount",
        maxAmount: "$maxAmount",
        payment: {
          loanTerm: "$payment.loanTerm",
          paymentFrequency: "$payment.paymentFrequency",
          minApr: "$payment.minApr",
          maxApr: "$payment.maxApr",
          loanExtensionTime: "$payment.loanExtensionTime"
        },
        creator: "$creator",
        updatedAt: { $toLong: "$updatedAt" },
        createdAt: { $toLong: "$createdAt" }
      }
    },
    ])
    // Validate empty data
    if (conditionData.length == 0) {
      throw `The condition is not found!. Please try again.`
    }

    // Check permission
    if (conditionData[0].creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this condition.`
    }

    const { creator, ...result } = conditionData[0]

    // Return the result
    return {
      data: result
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updatePublishCondition = async (data: IUpdatePublishCondition) => {
  try {
    // Check if the condition exists for the specified user
    const conditionData = await LendingConditionModel.findOne({ _id: data.condition }).select({ _id: 1, creator: 1 }).lean()

    // If the condition is not found, throw an error
    if (!conditionData) {
      throw `The condition is not found.`
    }

    // Check permission owner
    if (conditionData.creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this condition.`
    }

    // Update the specified condition's 'active' field
    await LendingConditionModel.findOneAndUpdate({
      _id: data.condition
    }, {
      active: data.active
    })

    // Return a success message
    return {
      data: {
        message: `The updated condition was successful.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createCondition,
  updateCondition,
  deleteCondition,
  listCondition,
  detailCondition,
  updatePublishCondition
}
