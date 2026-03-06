import LendingAgreementModel from "../../../models/lendingAgreement"
import {
  IListAgreementInprogress,
  IDetailAgreementInprogress
} from "../../../types/lending"
import { prepareQuery } from "../../../helpers/query"
import { SC_STATUS } from "../../../consts/lending"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listAgreementInprogress = async (data: IListAgreementInprogress) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": -1 }') : { createdAt: -1 }

    // Build the initial query object
    let query: any = {}
    query.$or = [
      { creator: data.userId },
      { to: data.userId }
    ]
    query.scCreate = SC_STATUS.Success;
    query.scCancel = { $ne: SC_STATUS.Success };
    query.scAccept = SC_STATUS.Success;
    query.isDefaultOnLoan = false;
    query.isLoanForeclosed = false;
    query.isFullRepayment = false
    // Filter item name
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          'item.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
        }
      }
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
              $match: {
                creator: data.userId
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
          ],
          "as": "lendingcollateral"
        },
      },
      { "$unwind": { "path": "$lendingcollateral" } },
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
          agreement: "$_id",
          isLoan: "$isLoan",
          scLoanAgreementId: "$scLoanAgreementId",
          creator: {
            id: "$creator._id",
            name: "$creator.name",
            address: "$creator.address"
          },
          to: {
            id: "$to._id",
            name: "$to.name",
            address: "$to.address"
          },
          item: {
            chain: {
              id: "$lendingcollateral.chain._id",
              name: { $ifNull: ["$lendingcollateral.chain.name", null] },
              image: { $ifNull: ["$lendingcollateral.chain.image", null] },
            },
            currency: {
              id: "$lendingcollateral.currency._id",
              name: { $ifNull: ["$lendingcollateral.currency.symbol", null] },
              image: { $ifNull: ["$lendingcollateral.currency.image", null] },
              address: { $ifNull: ["$lendingcollateral.currency.addressCoin", null] }
            },
            itemAddress: { $ifNull: ["$lendingcollateral.itemAddress", null] },
            tokenId: { $ifNull: ["$lendingcollateral.tokenId", null] },
            tokenStandard: { $ifNull: ["$lendingcollateral.tokenStandard", null] },
            amount: { $ifNull: ["$lendingcollateral.amount", null] },
            name: { $ifNull: ["$lendingcollateral.name", null] },
            description: { $ifNull: ["$lendingcollateral.description", null] },
            urlImage: { $ifNull: ["$lendingcollateral.urlImage", null] },
          },
          loanPrincipal: "$loanPrincipal",
          interest: "$interest",
          startDate: { $toLong: "$startDate" },
          dueDate: { $toLong: "$dueDate" },
          paidInstallment: "$paidInstallment",
          payment: {
            loanTerm: { $ifNull: ["$payment.loanTerm", null] },
            paymentFrequency: { $ifNull: ["$payment.paymentFrequency", null] },
            apr: { $ifNull: ["$payment.apr", null] },
            loanExtensionTime: { $ifNull: ["$payment.loanExtensionTime", null] },
          },
          lender: {
            $cond: {
              if: "$isLoan",
              then: { id: "$to._id", name: "$to.name", address: "$to.address" },
              else: { id: "$creator._id", name: "$creator.name", address: "$creator.address" }
            }
          },
          isLastPayment: {
            $cond: {
              if: { "$eq": [{ "$add": ["$paidInstallment", 1] }, "$payment.loanTerm"] },
              then: true,
              else: false
            }
          },
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
      },
      {
        ...search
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
      },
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

const detailAgreementInprogress = async (data: IDetailAgreementInprogress) => {
  try {

    // Build the initial query object
    let query: any = {}
    query._id = ObjectId(data.agreement)
    query.$or = [
      { creator: data.userId },
      { to: data.userId }
    ]
    query.scCreate = SC_STATUS.Success;
    query.scCancel = { $ne: SC_STATUS.Success };
    query.scAccept = SC_STATUS.Success;
    query.isDefaultOnLoan = false;
    query.isLoanForeclosed = false;
    query.isFullRepayment = false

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
              $match: {
                creator: data.userId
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
          ],
          "as": "lendingcollateral"
        },
      },
      { "$unwind": { "path": "$lendingcollateral" } },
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
          agreement: "$_id",
          isLoan: "$isLoan",
          scLoanAgreementId: '$scLoanAgreementId',
          creator: {
            id: "$creator._id",
            name: "$creator.name",
            address: "$creator.address"
          },
          to: {
            id: "$to._id",
            name: "$to.name",
            address: "$to.address"
          },
          item: {
            chain: {
              id: "$lendingcollateral.chain._id",
              name: { $ifNull: ["$lendingcollateral.chain.name", null] },
              image: { $ifNull: ["$lendingcollateral.chain.image", null] },
            },
            currency: {
              id: "$lendingcollateral.currency._id",
              name: { $ifNull: ["$lendingcollateral.currency.symbol", null] },
              image: { $ifNull: ["$lendingcollateral.currency.image", null] },
              address: { $ifNull: ["$lendingcollateral.currency.addressCoin", null] }
            },
            itemAddress: { $ifNull: ["$lendingcollateral.itemAddress", null] },
            tokenId: { $ifNull: ["$lendingcollateral.tokenId", null] },
            tokenStandard: { $ifNull: ["$lendingcollateral.tokenStandard", null] },
            amount: { $ifNull: ["$lendingcollateral.amount", null] },
            name: { $ifNull: ["$lendingcollateral.name", null] },
            description: { $ifNull: ["$lendingcollateral.description", null] },
            urlImage: { $ifNull: ["$lendingcollateral.urlImage", null] },
          },
          loanPrincipal: "$loanPrincipal",
          interest: "$interest",
          startDate: { $toLong: "$startDate" },
          dueDate: { $toLong: "$dueDate" },
          paidInstallment: "$paidInstallment",
          payment: {
            loanTerm: { $ifNull: ["$payment.loanTerm", null] },
            paymentFrequency: { $ifNull: ["$payment.paymentFrequency", null] },
            apr: { $ifNull: ["$payment.apr", null] },
            loanExtensionTime: { $ifNull: ["$payment.loanExtensionTime", null] },
          },
          lender: {
            $cond: {
              if: "$isLoan",
              then: { id: "$to._id", name: "$to.name", address: "$to.address" },
              else: { id: "$creator._id", name: "$creator.name", address: "$creator.address" }
            }
          },
          isLastPayment: {
            $cond: {
              if: { "$eq": [{ "$add": ["$paidInstallment", 1] }, "$payment.loanTerm"] },
              then: true,
              else: false
            }
          },
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" }
        }
      },
    ])

    // Return the result
    return {
      data: result[0] ? result[0] : {},
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listAgreementInprogress,
  detailAgreementInprogress
}