import NegotiationModel from "../../models/lendingNegotiation"
import AgreementModel from "../../models/lendingAgreement"
import HistoryAgreementModel from "../../models/LendingHistoryAgreement"
import LendingAgreementModel from "../../models/lendingAgreement"
import LendingCollateralModel from "../../models/lendingCollateral"
import LendingConditionModel from "../../models/lendingCondition"
import {
  ICreateAgreement,
  IAcceptAgreement,
  IListAgreement,
  IDetailAgreementConsideration,
  IListCollateral,
  IDetailCollateral,
  IListCondition,
  IRejectAgreement
} from "../../types/lending"
import { prepareQuery } from "../../helpers/query"
import {
  SC_STATUS
} from "../../consts/lending"

import { checkPageLimit } from "../../helpers/validateFunction"

import {
  getCreateAgreementEvent,
  getAcceptAgreementEvent,
  getRejectAgreementEvent,
  calculateInterest,
  getCancelAgreementEvent,
  listConditionRedis,
  filterConditionAmount
} from "../../helpers/lending"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createAgreement = async (data: ICreateAgreement) => {
  try {
    // Verify negotiation is exists?
    const foundNegotiation = await NegotiationModel.findOne({ _id: data.negotiation })
      .populate({
        path: 'collateral',
        select: '_id active isCollateral creator'
      }).select({
        collateral: 1,
        isReject: 1,
        isAccept: 1,
        creator: 1,
        payment: 1,
        loanPrincipal: 1,
        to: 1
      }).lean()
    // Not found
    if (!foundNegotiation) {
      throw `The negotiation is not found!`
    }
    // Reject
    if (foundNegotiation.isReject) {
      throw `This negotiations was rejected`
    }
    // Verify collateral
    if (!foundNegotiation.collateral) {
      throw `The collateral is not found!`
    }
    // Collacteral is active?
    if (!foundNegotiation.collateral.active) {
      throw `The collateral unavailable.`
    }
    // Collateral already in lending process.
    if (foundNegotiation.collateral.isCollateral) {
      throw `The collateral unavailable.`
    }
    let updateNegotiation = {}
    // Not accept
    if (!foundNegotiation.isAccept) {
      if (foundNegotiation.creator.toString() !== data.userId.toString()) {
        throw `The negotiations have not yet been concluded.`
      } else {
        updateNegotiation = {
          isAccept: true
        }
      }
    }

    // Create agreement
    const newAgreement = await AgreementModel.create({
      collateral: foundNegotiation.collateral._id,
      txHashCreate: data.txHash,
      scCreate: SC_STATUS.Pending,
      creator: foundNegotiation.creator,
      to: foundNegotiation.to,
      payment: foundNegotiation.payment,
      loanPrincipal: foundNegotiation.loanPrincipal,
      isLoan: foundNegotiation.collateral.creator.toString() == foundNegotiation.creator.toString() ? true : false,
    })
    // Get AgreementId
    const foundAgreementEventId = await getCreateAgreementEvent()
    // Create agreement history
    await HistoryAgreementModel.create({
      agreementId: newAgreement._id,
      event: foundAgreementEventId,
      status: SC_STATUS.Pending
    })

    await LendingCollateralModel.updateOne({
      _id: foundNegotiation.collateral._id,
    }, {
      isCollateral: true,
      updatedAt: new Date()
    })

    await NegotiationModel.updateOne({
      _id: data.negotiation
    }, {
      ...updateNegotiation,
      isAgreement: true,
      updatedAt: new Date()
    })


    return {
      data: {
        message: `Thank you for the information. The system will take some time for a transaction to be confirmed.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const acceptAgreement = async (data: IAcceptAgreement) => {
  try {
    // Verify agrement is exists?
    const foundAgreement = await AgreementModel.findOne({ _id: data.agreement })
      .select({
        scCreate: 1,
        scCancel: 1,
        scAccept: 1,
        creator: 1,
        to: 1
      }).lean()
    // Not found
    if (!foundAgreement) {
      throw `The agreement is not found!`
    }

    // The creators can't aggree their contract..
    if (foundAgreement.to.toString() !== data.userId.toString()) {
      throw `The agreement can’t accept.`
    }
    // The creation process hasn't finished yet.
    if (foundAgreement.scCreate !== SC_STATUS.Success) {
      throw `The agreement can’t accept.`
    }
    // Already canceled.
    if (foundAgreement.scCancel == SC_STATUS.Success) {
      throw `The agreement was canceled.`
    }

    // Already accepted.
    if (foundAgreement.scAccept == SC_STATUS.Success) {
      throw `The agreement can’t accept.`
    }

    // Update agreement
    await AgreementModel.findOneAndUpdate({ _id: data.agreement }, {
      txHashAccept: data.txHash,
      scAccept: SC_STATUS.Pending,
      updatedAt: new Date()
    })
    // Get AgreementId
    const foundAssignmentEventId = await getAcceptAgreementEvent()
    // Create agreement history
    await HistoryAgreementModel.create({
      agreementId: data.agreement,
      event: foundAssignmentEventId,
      status: SC_STATUS.Pending
    })
    return {
      data: {
        message: `Thank you for the information. The system will take some time for a transaction to be confirmed.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const cancelAgreement = async (data: IAcceptAgreement) => {
  try {
    // Verify agrement is exists?
    const foundAgreement = await AgreementModel.findOne({ _id: data.agreement })
      .select({
        scCreate: 1,
        scCancel: 1,
        scAccept: 1,
        collateral: 1,
        creator: 1
      }).lean()
    // Not found
    if (!foundAgreement) {
      throw `The agreement is not found!`
    }
    // If not the creators, User can't cancel their contract.
    if (foundAgreement.creator.toString() !== data.userId.toString()) {
      throw `The agreement can’t cancel.`
    }
    // The creation process hasn't finished yet.
    if (foundAgreement.scCreate !== SC_STATUS.Success) {
      throw `The agreement can’t cancel.`
    }
    // Already canceled.
    if (foundAgreement.scCancel == SC_STATUS.Success) {
      throw `The agreement was canceled.`
    }

    // Already accept.
    if (foundAgreement.scAccept == SC_STATUS.Success) {
      throw `The agreement can’t cancel.`
    }

    // Update agreement
    await AgreementModel.findOneAndUpdate({ _id: data.agreement }, {
      txHashCancel: data.txHash,
      scCancel: SC_STATUS.Pending,
      updatedAt: new Date()
    })
    // Get AgreementId
    const foundAgreementEventId = await getCancelAgreementEvent()
    // Create agreement history
    await HistoryAgreementModel.create({
      agreementId: data.agreement,
      event: foundAgreementEventId,
      status: SC_STATUS.Pending
    })

    await LendingCollateralModel.updateOne({
      _id: foundAgreement.collateral
    }, {
      isCollateral: false,
      updatedAt: new Date()
    })
    return {
      data: {
        message: `Thank you for the information. The system will take some time for a transaction to be confirmed.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }


}

const listAgreement = async (data: IListAgreement) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": -1 }') : { createdAt: -1 }

    // Build the initial query object
    let query: any = {}
    query.$or = [{
      creator: data.userId
    }, {
      to: data.userId
    }]
    query.scCreate = SC_STATUS.Success;
    query.scCancel = { $ne: SC_STATUS.Success };
    query.scAccept = { $ne: SC_STATUS.Success };
    query.$nor = [{ isReject: true, to: data.userId }]

    let querysearch: any = {}
    // Filter item name
    if (data.search) {
      querysearch.name = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }

    if (data.isLoan !== null && data.isLoan !== undefined) {
      query.isLoan = data.isLoan
    }

    // Aggregate query
    let aggregate = await LendingAgreementModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "lendingcollaterals",
          "localField": "collateral",
          "foreignField": "_id",
          "pipeline": [
            {
              $match: querysearch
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
          ],
          "as": "item"
        },
      },
      { "$unwind": { "path": "$item" } },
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
          agreement: "$_id",
          isLoan: "$isLoan",
          from: {
            id: "$creator._id",
            name: "$creator.name",
            address: "$creator.address"
          },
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
              address: { $ifNull: ["$item.currency.addressCoin", null] },
            },
            itemAddress: { $ifNull: ["$item.itemAddress", null] },
            tokenId: { $ifNull: ["$item.tokenId", null] },
            tokenStandard: { $ifNull: ["$item.tokenStandard", null] },
            amount: { $ifNull: ["$item.amount", null] },
            name: { $ifNull: ["$item.name", null] },
            description: { $ifNull: ["$item.description", null] },
            urlImage: { $ifNull: ["$item.urlImage", null] },
          },
          loanPrincipal: "$loanPrincipal",
          scLoanAgreementId: "$scLoanAgreementId",
          isReject: { $ifNull: ["$isReject", false] },
          scAccept: "$scAccept",
          scCancel: "$scCancel",
          interest: "$interest",
          payment: "$payment",
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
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

const detailAgreementConsideration = async (data: IDetailAgreementConsideration) => {
  try {

    // Build the initial query object
    let query: any = {}
    query._id = ObjectId(data.agreement)
    query.$or = [{
      creator: data.userId
    }, {
      to: data.userId
    }]
    query.scCreate = SC_STATUS.Success;
    query.scCancel = { $ne: SC_STATUS.Success };
    query.scAccept = { $ne: SC_STATUS.Success };

    // Aggregate query
    let result = await LendingAgreementModel.aggregate([
      {
        $match: query
      },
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
          ],
          "as": "item"
        },
      },
      { "$unwind": { "path": "$item" } },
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
          agreement: "$_id",
          isLoan: "$isLoan",
          from: {
            id: "$creator._id",
            name: "$creator.name",
            address: "$creator.address"
          },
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
              address: { $ifNull: ["$item.currency.addressCoin", null] }
            },
            itemAddress: { $ifNull: ["$item.itemAddress", null] },
            tokenId: { $ifNull: ["$item.tokenId", null] },
            tokenStandard: { $ifNull: ["$item.tokenStandard", null] },
            amount: { $ifNull: ["$item.amount", null] },
            name: { $ifNull: ["$item.name", null] },
            description: { $ifNull: ["$item.description", null] },
            urlImage: { $ifNull: ["$item.urlImage", null] },
          },
          isReject: { $ifNull: ["$isReject", false] },
          scAccept: "$scAccept",
          scCancel: "$scCancel",
          loanPrincipal: "$loanPrincipal",
          interest: "$interest",
          scLoanAgreementId: "$scLoanAgreementId",
          payment: "$payment",
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
      }
    ])

    // Return the result
    return {
      data: result[0] ? result[0] : {},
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
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": -1 }') : { createdAt: -1 }

    // Build the initial query object
    let query: any = {}
    query.isDelete = false
    query.active = true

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
            name: "$creator.name"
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
      {
        $sort: sort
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
        collateral: "$_id",
        owner: {
          id: "$creator._id",
          name: "$creator.name"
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
      data: foundCollateral
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const listCondition = async (data: IListCondition) => {
  try {
    let conditions = await listConditionRedis()
    if (data.currency || data.minLoanAmount || data.maxLoanAmount || data.chain) {
      // Filter
      conditions = conditions.filter(item => (
        (data.currency ? item.currency.id === data.currency : true) &&
        (data.chain ? item.chain.id === data.chain : true) &&
        filterConditionAmount(item.minAmount, item.maxAmount, data.minLoanAmount, data.maxLoanAmount)
      ))
    }

    // Sort
    if (data.sort) {
      conditions.sort((a, b) => (a[data.sort] - b[data.sort]));
    } else {
      conditions.sort((a, b) => (a.createdAt - b.createdAt));
    }
    // Pagination
    const result = await checkPageLimit(conditions, data.limit, data.page)
    return {
      count: conditions.length,
      current: data.page <= 1 ? 1 : data.page,
      limit: data.limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const rejectAgreement = async (data: IRejectAgreement) => {
  try {
    // Verify agrement is exists?
    const foundAgreement = await AgreementModel.findOne({ _id: data.agreement })
      .select({
        scCreate: 1,
        scCancel: 1,
        scAccept: 1,
        creator: 1,
        to: 1
      }).lean()
    // Not found
    if (!foundAgreement) {
      throw `The agreement is not found!`
    }

    // The creators can't aggree their contract..
    if (foundAgreement.to.toString() !== data.userId.toString()) {
      throw `The agreement can’t cancel.`
    }
    // The creation process hasn't finished yet.
    if (foundAgreement.scCreate !== SC_STATUS.Success) {
      throw `The agreement can’t cancel.`
    }
    // Already canceled.
    if (foundAgreement.scCancel === SC_STATUS.Success) {
      throw `The agreement was canceled.`
    }

    // Already accepted.
    if (foundAgreement.scAccept === SC_STATUS.Success) {
      throw `The agreement can’t cancel.`
    }

    // Update agreement
    await AgreementModel.findOneAndUpdate({ _id: data.agreement }, {
      isReject: true,
      updatedAt: new Date()
    })
    // Get AgreementId
    const foundAgreementEventId = await getRejectAgreementEvent()
    // Create agreement history
    await HistoryAgreementModel.create({
      agreementId: data.agreement,
      event: foundAgreementEventId,
      status: SC_STATUS.Success
    })
    return {
      data: {
        message: `You rejected the agreement successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createAgreement,
  acceptAgreement,
  cancelAgreement,
  listAgreement,
  detailAgreementConsideration,
  listCollateral,
  detailCollateral,
  listCondition,
  rejectAgreement
}
