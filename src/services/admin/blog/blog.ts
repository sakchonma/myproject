import BlogReportModel from "../../../models/blogReport"
import {
  IListReportBlog,
  IUpdateDonateFeeRate,
  IUpdatePayFeeRate
} from "../../../types/blog"
import BlogEventRewardModel from "../../../models/blogEventReward"
import FeeModel from "../../../models/fee"
import {
  batchCreateEvent,
  setDonateFeeRate,
  setPayFeeRate
} from "../../../helpers/contract/blog"

const listReportBlog = async (data: IListReportBlog) => {
  try {
    const page = data.page ? data.page : 0
    const limit = data.limit ? data.limit : 0
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const totalBlogReport = await BlogReportModel.aggregate(
      [
        {
          "$lookup":
          {
            "from": "blogs",
            "localField": "blog",
            "foreignField": "_id",
            "as": "blog"
          }
        }, {
          "$unwind": "$blog"
        },
        {
          $group:
          {
            _id: "$blog",
            totalReport: { $sum: 1 },
          }
        },
        {
          $count: "total"
        }
      ]
    )

    const count: number = totalBlogReport.length > 0 ? totalBlogReport[0].total : 0

    const result = await BlogReportModel.aggregate(
      [
        {
          "$lookup":
          {
            "from": "blogs",
            "localField": "blog",
            "foreignField": "_id",
            "as": "blog"
          }
        }, {
          "$unwind": "$blog"
        },
        {
          $group:
          {
            _id: "$blog",
            totalReport: { $sum: 1 },
          }
        },
        {
          $project: {
            _id: 0,
            totalReport: "$totalReport",
            blog: {
              _id: "$_id._id",
              title: "$_id.title",
              shortDescription: "$_id.shortDescription",
              statusBlog: "$_id.statusBlog",
              active: "$_id.active",
              isBan: "$_id.isBan",
              blogTemp: "$_id.blogTemp",
              shortBody: {
                $ifNull: ["$_id.shortBody", null]
              },
              isPaidType: {
                $ifNull: ["$_id.isPaidType", false]
              }
            }
          }
        },
        {
          $sort: {
            totalReport: -1,
          }
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        }
      ]
    )

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const eventBlogToContract = async () => {
  try {
    const date = new Date().getTime()
    const eventOnSmartContract = await BlogEventRewardModel.find()
      .select({
        eventName: 1,
        rewardAmount: 1
      })
      .lean()

    const countEvent = eventOnSmartContract.length
    if (countEvent == 0) {
      throw `There are no events in the database.`
    }

    let pushEventSuccess = []
    let pushEventFail = []
    if (process.env.BLOGING_ADDRESS !== '') {
      for (let i = 0; i < countEvent; i++) {
        const result: any = await batchCreateEvent([eventOnSmartContract[i]])
        if (result) {
          if (result.status !== true) {
            pushEventFail.push({
              ...eventOnSmartContract[i],
              error: result.message
            })
            if (result.message != 'Returned error: execution reverted: [Blogging.approveBlogCreate] Blog already created') {
              await BlogEventRewardModel.updateOne({
                _id: eventOnSmartContract[i]._id
              }, {
                isOnSmartContract: false,
                updatedAt: date
              })
            }
          } else {
            pushEventSuccess.push(eventOnSmartContract[i])
            await BlogEventRewardModel.updateOne({
              _id: eventOnSmartContract[i]._id
            }, {
              isOnSmartContract: true,
              transactionHash: result.transactionHash || null,
              updatedAt: date
            })
          }
        } else {
          pushEventFail.push({
            ...eventOnSmartContract[i],
            error: 'Smart contract ERROR!'
          })
        }
      }
    }

    return {
      data: {
        success: pushEventSuccess.length > 0 ? pushEventSuccess : [],
        fail: pushEventFail.length > 0 ? pushEventFail : []
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateDonateFeeRate = async (data: IUpdateDonateFeeRate) => {
  try {
    const digits = data.donateFeeRate.toString().split('.');
    if (digits[1] && digits[1].length > 2) {
      throw `Please do not input more than two decimal places.`
    }
    const feesToSendToContract = (data.donateFeeRate * 100)
    if (feesToSendToContract > 10000) {
      throw `Please do not input more than 100 percent.`
    }

    const fee = +data.donateFeeRate.toFixed(2)
    const foundFee = await FeeModel.findOne({
      feature: 'Blog',
      subService: 'donateFeeRate'
    })
      .select({
        fee: 1
      }).lean()
    if (foundFee && foundFee.fee == fee) {
      throw `Equal to current value.`
    }

    const result: any = await setDonateFeeRate(feesToSendToContract)
    if (result) {
      if (result.status !== true) {
        throw result.message
      }
    } else {
      throw `Smart contract ERROR!`
    }

    await FeeModel.findOneAndUpdate({
      feature: 'Blog',
      subService: 'donateFeeRate'
    }, {
      fee: fee,
      createdBy: data.userId,
      updatedBy: data.userId,
      updatedAt: new Date().getTime()
    }, { upsert: true, setDefaultsOnInsert: true })

    return {
      data: {
        message: 'Donate fee rate was update successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updatePayFeeRate = async (data: IUpdatePayFeeRate) => {
  try {
    const digits = data.payFeeRate.toString().split('.');
    if (digits[1] && digits[1].length > 2) {
      throw `Please do not input more than two decimal places.`
    }
    const feesToSendToContract = (data.payFeeRate * 100)
    if (feesToSendToContract > 10000) {
      throw `Please do not input more than 100 percent.`
    }

    const fee = +data.payFeeRate.toFixed(2)
    const foundFee = await FeeModel.findOne({
      feature: 'Blog',
      subService: 'payFeeRate'
    })
      .select({
        fee: 1
      }).lean()
    if (foundFee && foundFee.fee == fee) {
      throw `Equal to current value.`
    }

    const result: any = await setPayFeeRate(feesToSendToContract)
    if (result) {
      if (result.status !== true) {
        throw result.message
      }
    } else {
      throw `Smart contract ERROR!`
    }

    await FeeModel.findOneAndUpdate({
      feature: 'Blog',
      subService: 'payFeeRate'
    }, {
      fee: fee,
      createdBy: data.userId,
      updatedBy: data.userId,
      updatedAt: new Date().getTime()
    }, { upsert: true, setDefaultsOnInsert: true })

    return {
      data: {
        message: 'Pay fee rate was update successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getDonateFeeRate = async () => {
  try {
    const foundFee = await FeeModel.findOne({
      feature: 'Blog',
      subService: 'donateFeeRate'
    }).select({
      fee: 1
    }).lean()

    if (!foundFee) {
      throw `Smart contract error.`
    }

    return {
      data: {
        fee: foundFee.fee
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getPayFeeRate = async () => {
  try {
    const foundFee = await FeeModel.findOne({
      feature: 'Blog',
      subService: 'payFeeRate'
    }).select({
      fee: 1
    }).lean()

    if (!foundFee) {
      throw `Smart contract error.`
    }

    return {
      data: {
        fee: foundFee.fee
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  listReportBlog,
  eventBlogToContract,
  updateDonateFeeRate,
  updatePayFeeRate,
  getDonateFeeRate,
  getPayFeeRate
}