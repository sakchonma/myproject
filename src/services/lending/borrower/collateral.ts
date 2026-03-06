import LendingCollateralModel from "../../../models/lendingCollateral"
import StableCoinModel from "../../../models/stableCoin"
import ChainModel from "../../../models/chain"
import {
  ICreateCollateral,
  IUpdatePublishCollateral,
  IListCollateral,
  IUpdateCollateral,
  IDeleteCollateral,
  IDetailCollateral,
  IListActiveCollateral
} from "../../../types/lending"

import {
  checkTokenStandard,
  checkCorrectAmount
} from "../../../utils/lending"
import { prepareQuery } from "../../../helpers/query"

import {
  PAYMENT_LIMIT
} from "../../../consts/lending"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createCollateral = async (data: ICreateCollateral) => {
  try {

    // Validate token
    const validToken = await checkTokenStandard(data.item.tokenStandard)
    if (!validToken) {
      throw `The tokenStandard is invalid.`
    }

    //Check token and amount
    const isCorrectAmount = await checkCorrectAmount(data.item.tokenStandard, data.item.amount)
    if (!isCorrectAmount.valid) {
      throw isCorrectAmount.message
    }

    // Verrify payment option less then 4
    if (data.payment && data.payment.length >= PAYMENT_LIMIT) {
      throw `The payment options must be less than ${PAYMENT_LIMIT}`
    }

    // validate currency
    const foundCurrency = await StableCoinModel.findOne({
      _id: data.item.currency,
      isActive: true
    })
      .select({ _id: 1 })
      .lean()

    if (!foundCurrency) {
      throw `The currency is not found!.`
    }

    // validate chain
    const foundChain = await ChainModel.findOne({
      _id: data.item.chain
    }).
      select({ _id: 1 })
      .lean()

    if (!foundChain) {
      throw `The chain not found!`
    }
    // Save data
    await LendingCollateralModel.create({
      creator: data.userId,
      chain: data.item.chain,
      currency: data.item.currency,
      itemAddress: data.item.itemAddress,
      tokenId: data.item.tokenId,
      tokenStandard: data.item.tokenStandard,
      name: data.item.name,
      description: data.item.description,
      urlImage: data.item.urlImage,
      amount: data.item.amount,
      note: data.note,
      active: false,
      isCollateral: false,
      loanPrincipal: data.loanPrincipal,
      payment: data.payment,
      createdAt: new Date()
    })
    return {
      data: {
        message: `The created collateral was successful.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateCollateral = async (data: IUpdateCollateral) => {
  try {

    // Validate token
    const validToken = await checkTokenStandard(data.item.tokenStandard)
    if (!validToken) {
      throw `The tokenStandard is invalid.`
    }

    // Validate token and amount
    const isCorrectAmount = await checkCorrectAmount(data.item.tokenStandard, data.item.amount)
    if (!isCorrectAmount.valid) {
      throw isCorrectAmount.message
    }
    // Verrify payment option less then 4
    if (data.payment && data.payment.length >= PAYMENT_LIMIT) {
      throw `The payment options must be less than ${PAYMENT_LIMIT}`
    }
    // Validate collateral 
    const foundCollateral = await LendingCollateralModel.findOne({ _id: data.collateral, isDelete: false }).select({ _id: 1, creator: 1, isCollateral: 1 }).lean()
    if (!foundCollateral) {
      throw `The collateral is not found.`
    }

    // Check permission.
    if (foundCollateral.creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this collateral.`
    }
    // Check isCollateral status
    if (foundCollateral.isCollateral) {
      throw `Collateral is already in lending.`
    }

    // Validate currency
    const foundCurrency = await StableCoinModel.findOne({
      _id: data.item.currency,
      isActive: true
    })
      .select({ _id: 1 })
      .lean()

    if (!foundCurrency) {
      throw `The currency is not found!.`
    }

    // Validate chain
    const foundChain = await ChainModel.findOne({
      _id: data.item.chain
    }).
      select({ _id: 1 })
      .lean()

    if (!foundChain) {
      throw `The chain not found!`
    }

    // Update
    await LendingCollateralModel.updateOne({
      _id: data.collateral,
      isCollateral: false,
      isDelete: false
    }, {
      chain: data.item.chain,
      currency: data.item.currency,
      itemAddress: data.item.itemAddress,
      tokenId: data.item.tokenId,
      tokenStandard: data.item.tokenStandard,
      name: data.item.name,
      description: data.item.description,
      urlImage: data.item.urlImage,
      amount: data.item.amount,
      note: data.note,
      active: false,
      isCollateral: false,
      loanPrincipal: data.loanPrincipal,
      payment: data.payment,
      updatedAt: new Date()
    })

    return {
      data: {
        message: `The updated collateral was successful.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteCollateral = async (data: IDeleteCollateral) => {
  try {
    // Validate Collateral
    const foundCollateral = await LendingCollateralModel.findOne({ _id: data.collateral, isDelete: false }).select({ _id: 1, creator: 1, isCollateral: 1 }).lean()
    if (!foundCollateral) {
      throw `The collateral is not found!. Please try again.`
    }

    // Check permission
    if (foundCollateral.creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this collateral.`
    }

    if (foundCollateral.isCollateral) {
      throw `These NFTs are collateral.`
    }

    // Update by soft delete
    await LendingCollateralModel.updateOne({
      _id: data.collateral,
      isCollateral: false
    }, {
      isDelete: true,
      active: false,
      updatedAt: new Date()
    })

    return {
      data: {
        message: `The collateral was deleted from the lending successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updatePublishCollateral = async (data: IUpdatePublishCollateral) => {
  try {
    // Check if the collateral exists for the specified user
    const checkCollateral = await LendingCollateralModel.findOne({ _id: data.collateral, creator: data.userId }).select({ _id: 1, isCollateral: 1, creator: 1 }).lean()

    // If the collateral is not found, throw an error
    if (!checkCollateral) {
      throw `The collateral is not found.`
    }

    // Check permission owner
    if (checkCollateral.creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this collateral.`
    }

    // If isCollateral is true, throw an error
    if (checkCollateral.isCollateral == true) {
      throw `These NFTs are collateral.`
    }

    // Update the specified collateral's 'active' field
    await LendingCollateralModel.findOneAndUpdate({
      _id: data.collateral
    }, {
      active: data.active
    })

    // Return a success message
    return {
      data: {
        message: `The updated collateral was successful.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listCollateral = async (data: IListCollateral) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": -1 }') : { createdAt: -1 }

    // Build the initial query object
    let query: any = {}
    query.creator = data.userId
    query.isCollateral = false
    query.isDelete = false

    if (data.search) {
      query.name = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }
    const count: number = await LendingCollateralModel.countDocuments(query)

    // Aggregate query
    let result = await LendingCollateralModel.aggregate([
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
          collateral: "$_id",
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
          active: "$active",
          payment: "$payment",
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

const detailCollateral = async (data: IDetailCollateral) => {
  try {
    // Validate Collateral
    const foundCollateral = await LendingCollateralModel.aggregate([{
      $match: {
        _id: ObjectId(data.collateral),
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
        collateral: "$_id",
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
        note: "$note",
        active: "$active",
        isCollateral: "$isCollateral",
        payment: "$payment",
        creator: "$creator",
        updatedAt: { $toLong: "$updatedAt" },
        createdAt: { $toLong: "$createdAt" }
      }
    },
    ])

    if (foundCollateral.length == 0) {
      throw `The collateral is not found!. Please try again.`
    }

    // Check permission
    if (foundCollateral[0].creator.toString() !== data.userId.toString()) {
      throw `You are not owner of this collateral.`
    }

    const { creator, ...collateralWithoutCreator } = foundCollateral[0]

    return {
      data: collateralWithoutCreator
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listActiveCollateral = async (data: IListActiveCollateral) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": 1 }') : { createdAt: 1 }

    // Build the initial query object
    let query: any = {}
    query.creator = data.userId
    query.isCollateral = false
    query.isDelete = false
    query.active = true

    if (data.search) {
      query.name = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }
    if (data.currency) {
      query.currency = ObjectId(data.currency)
    }

    // Aggregate query
    let result = await LendingCollateralModel.aggregate([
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
          collateral: "$_id",
          item: {
            chain: {
              id: "$chain._id",
              name: { $ifNull: ["$chain.name", null] },
              image: { $ifNull: ["$chain.image", null] },
            },
            currency: {
              id: "$currency._id",
              name: { $ifNull: ["$currency.symbol", null] },
              tokenAddress: { $ifNull: ["$currency.addressCoin", null] },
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
          active: "$active",
          payment: "$payment",
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
      }, {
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
      count: result[0].count.length > 0 ? result[0].count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result[0].result.length > 0 ? result[0].result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export {
  createCollateral,
  updatePublishCollateral,
  listCollateral,
  updateCollateral,
  deleteCollateral,
  detailCollateral,
  listActiveCollateral
}