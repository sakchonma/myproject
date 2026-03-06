import HistoryPaymentModel from "../../../models/lendingHistoryPayment"
import {
  IListHistoryPayment,
} from "../../../types/lending"
import { prepareQuery } from "../../../helpers/query"
import { EVENT_NAME } from "../../../consts/lending"
import {
  SC_STATUS
} from "../../../consts/lending"

import {
  isValidHistoryPaymentEvent
} from "../../../helpers/lending"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listHistoryPayment = async (data: IListHistoryPayment) => {
  try {
    // Set default values for page, limit, and skip
    const page = data.page ? data.page : 0;
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '": -1 }') : { createdAt: -1 }

    // Build the initial query object
    let agreementQuery: any = {}
    agreementQuery.$or = [{
      creator: data.userId
    }, {
      to: data.userId
    }]

    let query: any = {}
    // Filter search event
    if (data.event) {
      if (!await isValidHistoryPaymentEvent(data.event)) {
        throw `Event is not valid.`
      }
      query.event = ObjectId(data.event)
    }

    let querySearch: any = {}
    // Filter item name
    if (data.search) {
      querySearch.name = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }


    // Aggregate query
    let aggregate = await HistoryPaymentModel.aggregate([
      {
        $match: query
      },

      {
        "$lookup":
        {
          "from": "lendingagreements",
          "localField": "agreementId",
          "foreignField": "_id",
          "pipeline": [
            {
              $match: agreementQuery
            },
            {
              "$lookup":
              {
                "from": "lendingcollaterals",
                "localField": "collateral",
                "foreignField": "_id",
                "pipeline": [
                  {
                    $match: querySearch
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
            { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } }
          ],
          "as": "agreement"
        },
      },
      { "$unwind": { "path": "$agreement" } },
      {
        $group: {
          _id: {
            event: "$event",
            agreement: '$agreement._id',
            txHash: '$txHash'
          },
          lastDoc: { $last: '$$ROOT' },
        }
      },
      { $replaceRoot: { newRoot: "$lastDoc" } },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        },
      },
      { "$unwind": { "path": "$event" } },
      {
        $project:
        {
          _id: 0,
          history: "$_id",
          agreement: "$agreement._id",
          isLoan: "$agreement.isLoan",
          creator: {
            id: "$agreement.creator._id",
            name: "$agreement.creator.name",
            address: "$agreement.creator.address"
          },
          to: {
            id: "$agreement.to._id",
            name: "$agreement.to.name",
            address: "$agreement.to.address"
          },
          item: {
            chain: {
              id: "$agreement.item.chain._id",
              name: { $ifNull: ["$agreement.item.chain.name", null] },
              image: { $ifNull: ["$agreement.item.chain.image", null] }
            },
            currency: {
              id: "$agreement.item.currency._id",
              name: { $ifNull: ["$agreement.item.currency.symbol", null] },
              image: { $ifNull: ["$agreement.item.currency.image", null] }
            },
            itemAddress: { $ifNull: ["$agreement.item.itemAddress", null] },
            tokenId: { $ifNull: ["$agreement.item.tokenId", null] },
            tokenStandard: { $ifNull: ["$agreement.item.tokenStandard", null] },
            amount: { $ifNull: ["$agreement.item.amount", null] },
            name: { $ifNull: ["$agreement.item.name", null] },
            description: { $ifNull: ["$agreement.item.description", null] },
            urlImage: { $ifNull: ["$agreement.item.urlImage", null] },
          },
          loanPrincipal: "$agreement.loanPrincipal",
          interest: "$interest",
          status: "$status",
          payment: {
            loanTerm: "$agreement.payment.loanTerm",
            paymentFrequency: "$agreement.payment.paymentFrequency",
            apr: "$agreement.payment.apr",
            fees: "$agreement.payment.fees",
            loanExtensionTime: "$agreement.payment.loanExtensionTime"
          },
          eventName: "$event.eventName",
          txHash: "$txHash",
          paidInstallment: "$paidInstallment",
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

export {
  listHistoryPayment
}
