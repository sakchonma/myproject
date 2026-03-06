import LendingCollateralModel from "../../models/lendingCollateral"
import LendingNegotiationModel from "../../models/lendingNegotiation"
import {
  IDetailCollateral,
  IListCollaterals
} from "../../types/lending"
import {
  IListCollateralNegotiation
} from "../../types/lending"

import {
  listCollateralRedis,
  filterAmount
} from "../../helpers/lending"

import {
  prepareQuery
} from "../../helpers/query"
import { LIMIT_TIME } from "../../consts/lending"
import { checkPageLimit } from "../../helpers/validateFunction"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const detailCollateral = async (data: IDetailCollateral) => {
  try {
    // Find Collateral
    const foundCollateral = await LendingCollateralModel.aggregate([{
      $match: {
        _id: ObjectId(data.collateral),
        isDelete: false,
        active: true,
        isCollateral: false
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
        collateral: "$_id",
        owner: {
          id: "$creator._id",
          name: "$creator.name",
          image: "$creator.image",
          address: "$creator.address"
        },
        item: {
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
          itemAddress: { $ifNull: ["$itemAddress", null] },
          tokenId: { $ifNull: ["$tokenId", null] },
          tokenStandard: { $ifNull: ["$tokenStandard", null] },
          amount: { $ifNull: ["$amount", null] },
          name: { $ifNull: ["$name", null] },
          description: { $ifNull: ["$description", null] },
          urlImage: { $ifNull: ["$urlImage", null] },
        },
        loanPrincipal: "$loanPrincipal",
        payment: "$payment",
        updatedAt: { $toLong: "$updatedAt" },
        createdAt: { $toLong: "$createdAt" }
      }
    },
    ])

    if (foundCollateral.length == 0) {
      throw `The collateral is not found!. Please try again.`
    }

    return {
      data: foundCollateral[0]
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const listNegotiation = async (data: IListCollateralNegotiation) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": 1 }') : { 'createdAt': 1 }

    // For createdAt + LIMIT_TIME > currentTime
    const dateTime = new Date().getTime() - LIMIT_TIME
    const dateTimeDecreaseLimit = new Date(dateTime)
    // Build the initial query object
    let query: any = {
      isAgreement: false,
      $or: [{
        from: data.userId
      }, {
        to: data.userId
      }],
      createdAt: { $gte: dateTimeDecreaseLimit }
    }

    // Aggregate query
    let aggregate = await LendingNegotiationModel.aggregate([
      {
        $match: query
      },
      {
        $group: {
          _id: {
            collateral: "$collateral"
          },
          lastDoc: { $last: '$$ROOT' },
        }
      },
      { $replaceRoot: { newRoot: "$lastDoc" } },
      {
        "$lookup": {
          "from": "lendingcollaterals",
          "localField": "collateral",
          "foreignField": "_id",
          "pipeline": [{
            $match: {
              isCollateral: false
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
          ],
          "as": "item",
        },
      },
      { "$unwind": { "path": "$item" } },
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
          borrower: {
            id: "$item.creator._id",
            name: "$item.creator.name",
          },
          collateral: "$item._id",
          item: {
            chain: {
              id: "$item.chain._id",
              name: { $ifNull: ["$item.chain.name", null] },
              image: { $ifNull: ["$item.chain.image", null] },
            },
            currency: {
              id: "$item.currency._id",
              name: { $ifNull: ["$item.currency.symbol", null] },
              image: { $ifNull: ["$item.currency.image", null] },
            },
            itemAddress: { $ifNull: ["$item.itemAddress", null] },
            tokenId: { $ifNull: ["$item.tokenId", null] },
            tokenStandard: { $ifNull: ["$item.tokenStandard", null] },
            amount: { $ifNull: ["$item.amount", null] },
            name: { $ifNull: ["$item.name", null] },
            description: { $ifNull: ["$item.description", null] },
            urlImage: { $ifNull: ["$item.urlImage", null] },
          },
          loanPrincipal: "$loanPrincipal"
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
const listCollateral = async (data: IListCollaterals) => {
  try {
    // get collateral list from redis
    let collaterals = await listCollateralRedis()
    if (data.search || data.currency || data.minLoanAmount || data.maxLoanAmount || data.chain) {

      let searchPattern = null
      if (data.search) {
        searchPattern = new RegExp(prepareQuery(data.search), 'i')
      }
      // Filter
      collaterals = collaterals.filter(item => (
        (data.search ? searchPattern.test(item.item.name) : true) &&
        (data.currency ? item.item.currency.id === data.currency : true) &&
        (data.chain ? item.item.chain.id === data.chain : true) &&
        filterAmount(item.loanPrincipal, data.minLoanAmount, data.maxLoanAmount)
      ))
    }
    // Sort
    if (data.sort) {
      collaterals.sort((a, b) => (a[data.sort] - b[data.sort]));
    } else {
      collaterals.sort((a, b) => (a.createdAt - b.createdAt));
    }
    // Pagination
    const result = await checkPageLimit(collaterals, data.limit, data.page)
    return {
      count: collaterals.length,
      current: data.page <= 1 ? 1 : data.page,
      limit: data.limit,
      data: result.length > 0 ? result : [],
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export {
  detailCollateral,
  listNegotiation,
  listCollateral
}
