import { SC_STATUS } from "../../../consts/lending"
import AgreementModel from "../../../models/lendingAgreement"
import {
  IDetailAgreement,
  IListAgreement,
  IPagination
} from "../../../types/lending"
import { escapeRegExp } from "../../../helpers/query"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const detailAgreement = async (data: IDetailAgreement) => {
  try {
    // Find Agreement
    const foundAgreement = await AgreementModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.agreement),
          $or: [{
            creator: data.userId
          }, {
            to: data.userId
          }],
          scCreate: SC_STATUS.Success,
          scCancel: {
            $ne: SC_STATUS.Success
          },
          scAccept: SC_STATUS.Success,
          isLoanForeclosed: false,
          isFullRepayment: false
        }
      },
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
        "$lookup":
        {
          "from": "lendingcollaterals",
          "localField": "collateral",
          "foreignField": "_id",
          "pipeline": [
            {
              $match: {
                creator: {
                  $ne: data.userId
                }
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
          "as": "item"
        },
      },
      { "$unwind": { "path": "$item" } },
      {
        $project: {
          _id: 0,
          agreement: "$_id",
          scLoanAgreementId: "$scLoanAgreementId",
          item: {
            chain: {
              id: "$item.chain._id",
              name: { $ifNull: ["$item.chain.name", null] },
              image: { $ifNull: ["$item.chain.image", null] },
            },
            currency: {
              id: { $ifNull: ["$item.currency._id", null] },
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
            urlImage: { $ifNull: ["$item.urlImage", null] }
          },
          creator: {
            id: { $ifNull: ["$creator._id", null] },
            name: { $ifNull: ["$creator.name", null] },
            image: { $ifNull: ["$creator.image", null] }
          },
          to: {
            id: { $ifNull: ["$to._id", null] },
            name: { $ifNull: ["$to.name", null] },
            image: { $ifNull: ["$to.image", null] }
          },
          loanPrincipal: "$loanPrincipal",
          interest: "$interest",
          startDate: {
            $toLong: "$startDate"
          },
          dueDate: {
            $toLong: "$dueDate"
          },
          paidInstallment: "$paidInstallment",
          isDefaultOnLoan: "$isDefaultOnLoan",
          isFullRepayment: "$isFullRepayment",
          payment: {
            loanTerm: { $ifNull: ["$payment.loanTerm", null] },
            paymentFrequency: { $ifNull: ["$payment.paymentFrequency", null] },
            apr: {
              $ifNull: ["$payment.apr", null]
            },
            fees: {
              $ifNull: ["$payment.fees", null]
            },
            loanExtensionTime: { $ifNull: ["$payment.loanExtensionTime", null] }
          },
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" },
          borrower: {
            $cond: {
              if: '$isLoan',
              then: {
                name: "$creator.name",
                id: "$creator._id",
                address: "$creator.address"
              }, else: {
                name: "$to.name",
                id: "$to._id",
                address: "$to.address"
              }
            }
          }
        }
      }
    ])
    // Not found.
    if (foundAgreement.length == 0) {
      throw `The agreement is not found!. Please try again.`
    }

    return {
      data: foundAgreement[0]
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listAgreement = async (data: IListAgreement) => {
  try {

    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": 1 }') : { createdAt: 1 }

    let pagination: IPagination = [
      {
        $skip: skip
      }
    ]

    // Get All agreements
    if (data.page > 0) {
      pagination.push(
        {
          $limit: limit
        })
    }

    // have seach keyword
    let searchQuery: any = {}
    if (data.search) {
      searchQuery = {
        name: { '$regex': await escapeRegExp(data.search), '$options': 'i' }
      }
    }

    // Find agreement
    const foundAgreement = await AgreementModel.aggregate([
      {
        $match: {
          $or: [{
            creator: data.userId
          }, {
            to: data.userId
          }],
          scCreate: SC_STATUS.Success,
          scCancel: {
            $ne: SC_STATUS.Success
          },
          scAccept: SC_STATUS.Success,
          isLoanForeclosed: false,
          isFullRepayment: false
        }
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
                creator: {
                  $ne: data.userId
                }
              }
            },
            {
              $match: searchQuery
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
        $sort: sort
      },
      {
        $project: {
          _id: 0,
          agreement: "$_id",
          isLoan: "$isLoan",
          scLoanAgreementId: '$scLoanAgreementId',
          item: {
            chain: {
              id: "$item.chain._id",
              name: { $ifNull: ["$item.chain.name", null] },
              image: { $ifNull: ["$item.chain.image", null] },
            },
            currency: {
              id: { $ifNull: ["$item.currency._id", null] },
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
            urlImage: { $ifNull: ["$item.urlImage", null] }
          },
          creator: {
            id: { $ifNull: ["$creator._id", null] },
            name: { $ifNull: ["$creator.name", null] },
            address: { $ifNull: ["$creator.address", null] }
          },
          loanPrincipal: "$loanPrincipal",
          interest: "$interest",
          startDate: {
            $toLong: "$startDate"
          },
          dueDate: {
            $toLong: "$dueDate"
          },
          isDefaultOnLoan: "$isDefaultOnLoan",
          paidInstallment: "$paidInstallment",
          isFullRepayment: "$isFullRepayment",
          payment: {
            loanTerm: { $ifNull: ["$payment.loanTerm", null] },
            paymentFrequency: { $ifNull: ["$payment.paymentFrequency", null] },
            apr: {
              $ifNull: ["$payment.apr", null]
            },
            fees: {
              $ifNull: ["$payment.fees", null]
            },
            loanExtensionTime: { $ifNull: ["$payment.loanExtensionTime", null] }
          },
          updatedAt: { $toLong: "$updatedAt" },
          createdAt: { $toLong: "$createdAt" },
          to: {
            id: { $ifNull: ["$to._id", null] },
            name: { $ifNull: ["$to.name", null] },
            address: { $ifNull: ["$to.address", null] }
          },
          borrower: {
            $cond: {
              if: '$isLoan',
              then: {
                name: "$creator.name",
                id: "$creator._id",
                address: "$creator.address"
              }, else: {
                name: "$to.name",
                id: "$to._id",
                address: "$to.address"
              }
            }
          }
        }
      },
      {
        $facet: {
          count: [{
            $count: "total"
          }],
          result: pagination
        },
      },
      { "$unwind": { "path": "$count", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          total: { $ifNull: ["$count.total", 0] },
          result: "$result"
        }
      }
    ])

    // Return the result
    return {
      count: foundAgreement.length ? foundAgreement[0].total : 0,
      current: data.page,
      limit: limit,
      data: foundAgreement.length ? foundAgreement[0].result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  detailAgreement,
  listAgreement
}
