import VotingContestModel from "../../models/votingContest"
import PackageModel from "../../models/package"
import {
  IVotingContestList,
  IQuery as IQueryVotingContest,
  IVotingContestPull, IUpdateVotingContest
} from "../../types/votingContest"
import {
  setVotingContest,
  voteContestProjRes
} from "../../utils/project/project"
import {
  adjustContest,
  initContest
} from "../../helpers/contract/contest"
import { ISaveVotingContest, ISaveVotingContestByDate, ICreateVotingContestPackage, IGetDate } from "../../types/packageList"
import VotingContest from "../../models/votingContest"
import { checkPackage } from "../../utils/package"
import {
  PACKAGE,
  BASE_REWARD,
  PERCENT_REWARD
} from "../../consts/package"

import {
  createPackageInContact
} from "../../helpers/contract/package"

import moment from "moment"
import { validateVoting, validatePackage } from "../../helpers/validateFunctionError"

const listVotingContest = async (data: IVotingContestList) => {
  try {
    let query: IQueryVotingContest = {}
    let page = 0
    let sort = '-createdAt'
    const typeCheck: string[] = ["1d", "7d", "1m", "3m"]

    // Check Voting Contest type matchs with constant ["1d", "7d", "1m", "3m"]
    if (data.type && typeCheck.includes(data.type)) {
      if (
        data &&
        typeCheck.includes(data.type)
      ) {
        query.type = data.type
      }
      if (
        data &&
        data.page
      ) {
        page = data.page
      }

      // Declare limit count skip variable
      const limit = data.limit
      const skip = page <= 1 ? 0 : ((page - 1) * limit)
      const count: number = await VotingContestModel.countDocuments(query)

      if (count < skip) {
        return {
          count: count,
          current: page <= 1 ? 1 : page,
          limit: limit,
          data: [],
        }
      }
      // Find votingcontest in DB which is type matches with request type then return
      const result = await VotingContestModel
        .find(query)
        .skip(skip)
        .limit(limit)
        .sort(sort)
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: result.length > 0 ? await setVotingContest(result) : [],
      }
    } else {
      throw `Package type is wrong`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailVotingContest = async (id: string) => {
  try {
    // Find voting contest in DB which is id matches with request id and get project info
    const votingContest = await VotingContestModel.findOne({
      _id: id
    }).populate({
      path: 'project',
      select: '_id name description contacts startDate'
    }).lean()
    if (!votingContest) {
      throw `votingContest is not found`
    }

    // return voting contest data with project details(_id,name,description,contacts,startDate)
    return {
      data: {
        _id: votingContest._id,
        project: await voteContestProjRes(votingContest.project),
        type: votingContest.type,
        startDate: (new Date(votingContest.startTimeAt)).getTime(),
        endDate: (new Date(votingContest.endTimeAt)).getTime(),
        active: votingContest.active
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const pullVotingContest = async (data: IVotingContestPull) => {
  try {
    // Find votingcontest in DB which is id matches with request id
    const checkVotingContestId = await VotingContestModel.findOne({
      _id: data.votingContestId
    })
    const dateTime = new Date().getTime()
    let statusPull = false
    // Remove project id from votingcontest and set statusPull = true
    if (checkVotingContestId) {
      await VotingContestModel.findOneAndUpdate({
        _id: data.votingContestId,
        project: data.projectId
      }, {
        $pull: {
          project: data.projectId
        },
        updatedAt: dateTime
      })
      statusPull = true
    }
    return {
      data: {
        _id: data.votingContestId,
        projectId: data.projectId,
        statusPull: statusPull
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateVotingContest = async (data: IUpdateVotingContest) => {
  try {
    const {
      contestId,
      startDate,
      endDate
    } = data
    // Find votingcontest in DB which is id matches with request id
    const votingContestInfo = await VotingContestModel.findById(contestId)
    if (!votingContestInfo) {
      throw `Voting contest not found`
    }

    const dateTime = new Date().getTime()
    const startDateTime = Math.floor(new Date(startDate).getTime() / 1000)
    const endDateTime = Math.floor(new Date(endDate).getTime() / 1000)

    // Check date condition startDate < now < endDate
    if (endDate < dateTime) {
      throw `The end date cannot be set less than the current date!`
    }

    if (startDate < dateTime) {
      throw `The start date cannot be set less than the current date!`
    }

    if (endDate < startDate) {
      throw `The end date cannot be set less than the start date!`
    }

    // Update votingcontest on smart contract
    if (process.env.VOTE_ADDRESS != "") {
      const adjustContestSmartContract: any = await adjustContest(
        contestId,
        startDateTime,
        endDateTime
      )
      if (adjustContestSmartContract) {
        if (adjustContestSmartContract.status !== true) {
          await validateVoting(adjustContestSmartContract.message)
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }

    // Update votingcontest in DB then return
    const resultUpdate: any = await VotingContestModel.findOneAndUpdate({
      _id: contestId
    }, {
      startTimeAt: startDate,
      endTimeAt: endDate,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })

    return {
      data: {
        "project": resultUpdate.project,
        "startTimeAt": resultUpdate.startTimeAt,
        "endTimeAt": resultUpdate.endTimeAt,
        "active": resultUpdate.active,
        "updatedAt": resultUpdate.updatedAt,
        "_id": resultUpdate._id,
        "type": resultUpdate.type,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getDateWeek = async (data: IGetDate) => {
  const {
    type,
    startDate,
    currentDate,
    packageId
  } = data
  // Set format to YYYY-MM-DD and set time start to 00:00:00 of that day
  const formattedDate = moment(startDate).format('YYYY-MM-DD')
  const timeStart = '00:00:00'
  const timeEnd = '23:59:00'

  // Set end time to 23:59:00 and plus 7 days from now
  // Ex. startTimeAt: 2022-06-28 17:00:00.000
  // Ex. endTimeAt: 2022-07-05 16:59:00.000
  const startTime = formattedDate + ' ' + timeStart
  let endDate = moment(formattedDate).add(6, 'days').format('YYYY-MM-DD')
  endDate = endDate + ' ' + timeEnd

  // Check cannot create duplicate time start
  const votingContestData = await VotingContest.findOne({
    type: type,
    startTimeAt: startTime
  })
  if (votingContestData) {
    throw `Can't create voting contest`
  }

  // Create new VotingContest model then save to DB
  const newContestWeek: any = new VotingContest({
    package: packageId,
    startTimeAt: new Date(startTime).getTime(),
    endTimeAt: new Date(endDate).getTime(),
    type: type,
    createdAt: currentDate,
    updatedAt: currentDate
  })

  await newContestWeek.save()
  return {
    data: newContestWeek
  }
}

const getDateMonth = async (data: IGetDate) => {
  const {
    type,
    startDate,
    currentDate,
    packageId
  } = data
  // Set format to YYYY-MM-DD and set time start to 00:00:00 of that month
  // Set end time to 23:59:00 and plus 1 month from now
  // Ex. startTimeAt: 2022-06-30 00:00:00.000
  // Ex. endTimeAt: 2022-07-29 23:59:00.000
  const startOfMonth = moment(startDate).startOf('month').format('YYYY-MM-DD' + ' ' + '00:00:00')
  const endOfMonth = moment(startDate).endOf('month').format('YYYY-MM-DD' + ' ' + '23:59:00')

  // Check cannot create duplicate time start
  const votingContestData = await VotingContest.findOne({
    type: type,
    startTimeAt: startOfMonth
  })
  if (votingContestData) {
    throw `Can't create voting contest`
  }

  // Create new VotingContest model then save to DB
  const newContestMonth: any = new VotingContest({
    package: packageId,
    startTimeAt: new Date(startOfMonth).getTime(),
    endTimeAt: new Date(endOfMonth).getTime(),
    type: type,
    createdAt: currentDate,
    updatedAt: currentDate
  })
  await newContestMonth.save()

  return {
    data: newContestMonth
  }
}

const getDateThreeMonth = async (data: IGetDate) => {
  const {
    type,
    startDate,
    currentDate,
    packageId
  } = data
  // Set format to YYYY-MM-DD and set time start to 00:00:00 of that month
  // Set end time to 23:59:00 and plus 3 months from now
  // Ex. startTimeAt: 2022-06-30 17:00:00.000
  // Ex. endTimeAt: 2022-09-30 16:59:00.000
  const startOfThreeMonth = moment(startDate).startOf('month').format('YYYY-MM-DD' + ' ' + '00:00:00')
  const endOfThreeMonth = moment(startDate).add(2, 'M').endOf('month').format('YYYY-MM-DD' + ' ' + '23:59:00')

  // Check cannot create duplicate time start
  const votingContestData = await VotingContest.findOne({
    type: type,
    startTimeAt: startOfThreeMonth
  })
  if (votingContestData) {
    throw `Can't create voting contest`
  }

  // Create new VotingContest model then save to DB
  const newContestThreeMonth: any = new VotingContest({
    package: packageId,
    startTimeAt: startOfThreeMonth,
    endTimeAt: endOfThreeMonth,
    type: type,
    createdAt: currentDate,
    updatedAt: currentDate
  })
  await newContestThreeMonth.save()

  return {
    data: newContestThreeMonth
  }
}

const getCustomDate = async (data: ISaveVotingContestByDate) => {
  const {
    startDate,
    endDate,
    currentDate
  } = data
  // Set format to YYYY-MM-DD and set time start to 00:00:00 of that day
  const formattedDate = moment(startDate).format('YYYY-MM-DD')
  const timeStart = '00:00:00'
  const timeEnd = '23:59:00'

  // Set end time to 23:59:00 and plus n days from now
  // Ex. startTimeAt: 2022-06-28 17:00:00.000
  // Ex. endTimeAt: 2022-07-05 16:59:00.000
  const startTime = formattedDate + ' ' + timeStart
  let endTime = moment(endDate).format('YYYY-MM-DD')
  endTime = endTime + ' ' + timeEnd

  // Check cannot create duplicate time start
  const votingContestData = await VotingContest.findOne({
    startTimeAt: startTime,
    endTimeAt: endTime
  })

  if (votingContestData) {
    throw `Can't create voting contest`
  }

  const startTimeDate = new Date(startTime)
  const endTimeDate = new Date(endTime)

  const diffDay = moment(endTime).diff(startTime, "days")
  const diffMonth = moment(endTime).diff(startTime, "months")
  let type = null
  if (diffMonth > 0) {
    type = `${diffMonth}m`
  } else {
    type = `${diffDay}d`
  }

  // Create new VotingContest model then save to DB
  const newContestWeek: any = new VotingContest({
    startTimeAt: startTimeDate.getTime(),
    endTimeAt: endTimeDate.getTime(),
    type: type,
    createdAt: currentDate,
    updatedAt: currentDate
  })

  await newContestWeek.save()
  return {
    data: newContestWeek
  }
}

const createVotingContest = async (data: ISaveVotingContest) => {
  try {
    const {
      packageId,
      startDate
    } = data
    // Check if startDate < dateCurrentTime then throw message
    const currentDate = new Date().getTime()
    const nowDate = moment(currentDate)
    const startDateTime = moment(data.startDate)
    if (nowDate.diff(startDateTime, 'seconds') > 1) {
      throw `start date time lest than current date time!`
    }

    // Check if package type is wrong then throw message ["7d", "1m", "3m"]
    const foundPackage = await PackageModel.findOne({
      _id: packageId
    }).select({ type: 1 }).lean()

    if (!foundPackage) {
      throw `Package is not found.`
    }
    const type: string = foundPackage.type || ""
    if (!await checkPackage(type)) {
      throw `Package type is wrong.`
    }

    // Save VotingContest in to DB according to request type ["7d", "1m", "3m"]
    let result
    if (type === PACKAGE[1]) {
      result = await getDateWeek({
        packageId,
        type,
        startDate,
        currentDate
      })
    } else if (type === PACKAGE[2]) {
      result = await getDateMonth({
        packageId,
        type,
        startDate,
        currentDate
      })
    } else if (type === PACKAGE[3]) {
      result = await getDateThreeMonth({
        packageId,
        type,
        startDate,
        currentDate
      })
    }

    const startTime = Math.floor(result.data.startTimeAt.getTime() / 1000)
    const endTime = Math.floor(result.data.endTimeAt.getTime() / 1000)

    // Save VotingContest data to smart contract with startTime and endTime /1000
    if (process.env.VOTE_ADDRESS != "") {
      const initContestSmartContract: any = await initContest(
        result.data._id.toString(),
        startTime,
        endTime
      )
      if (initContestSmartContract) {
        if (initContestSmartContract.status !== true) {
          await VotingContest.deleteOne({ _id: result.data._id })
          await validateVoting(initContestSmartContract.message)
        }
      } else {
        await VotingContest.deleteOne({ _id: result.data._id })
        throw `Smart contract ERROR!`
      }
    }

    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createVotingContestByDate = async (data: ISaveVotingContestByDate) => {
  try {
    const {
      startDate,
      endDate
    } = data

    // Check if startDate < dateCurrentTime then throw message
    const currentDate = new Date().getTime()
    const nowDate = new Date(currentDate)
    const startDateTime = new Date(data.startDate)

    if (startDateTime < nowDate) {
      throw `The start date must be greater than the current date.`
    }

    if (startDateTime.getMonth() == nowDate.getMonth() && startDateTime.getDate() - nowDate.getDate() < 1) {
      throw `The start date must be at least 1 day greater than the current date.`
    }

    if (startDate > endDate) {
      throw `The end date must be greater than start date.`
    }

    // Save VotingContest in to DB
    let result = await getCustomDate({
      startDate,
      endDate,
      currentDate
    })

    const startTime = Math.floor(result.data.startTimeAt.getTime() / 1000)
    const endTime = Math.floor(result.data.endTimeAt.getTime() / 1000)

    // Save VotingContest data to smart contract with startTime and endTime /1000
    if (process.env.VOTE_ADDRESS != "") {
      const initContestSmartContract: any = await initContest(
        result.data._id.toString(),
        startTime,
        endTime
      )
      if (initContestSmartContract) {
        if (initContestSmartContract.status !== true) {
          await VotingContest.deleteOne({ _id: result.data._id })
          await validateVoting(initContestSmartContract.message)
        }
      } else {
        await VotingContest.deleteOne({ _id: result.data._id })
        throw `Smart contract ERROR!`
      }
    }

    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createVotingContestPackage = async (data: ICreateVotingContestPackage) => {
  try {

    for (let i = 0; i < data.contest.length; i++) {
      const foundVotingContest = await VotingContestModel.findOne({
        _id: data.contest[i],
        package: null,
        type: `${data.typeDate}${data.typeText}`
      }).lean()

      if (!foundVotingContest) {
        throw `Some voting contest is not exist on this type or already have package.`
      }
    }
    const dateTime = new Date().getTime()

    // Separate price into percent according to PERCENT_REWARD settings
    let percentStake = data.price * PERCENT_REWARD.STAKE
    let percentVote = data.price * PERCENT_REWARD.VOTE
    let percentComment = data.price * PERCENT_REWARD.COMMENT
    let percentFree = data.price * PERCENT_REWARD.FREE
    let percentMarketing = data.price * PERCENT_REWARD.MARKETING
    let percentGas = data.price * PERCENT_REWARD.GAS
    const baseRewardPerVot = (percentVote) / BASE_REWARD.VOTE_MAX
    const baseRewardPerComment = (percentComment) / BASE_REWARD.VOTE_MAX

    // Round to integer and check sum if rounded up percentVote - 1 if rounded down percentVote + 1
    percentVote = +percentVote.toFixed(0)
    percentStake = +percentStake.toFixed(0)
    percentMarketing = +percentMarketing.toFixed(0)
    percentComment = +percentComment.toFixed(0)
    percentGas = +percentGas.toFixed(0)
    percentFree = +percentFree.toFixed(0)

    let sumAll = percentStake + percentVote + percentComment + percentFree + percentMarketing + percentGas
    let sumPrice = 0
    if (sumAll > data.price) {
      sumPrice = sumAll - data.price
      sumAll = sumAll - sumPrice
      percentVote = percentVote - 1
    } else if (sumAll < data.price) {
      sumPrice = data.price - sumAll
      sumAll = sumAll + sumPrice
      percentVote = percentVote + 1
    }

    if (sumAll !== data.price) {
      throw `Sum price wrong!`
    }

    // Create new package model to save to DB
    const newCreatePackage: any = new PackageModel({
      type: `${data.typeDate}${data.typeText}`,
      title: data.title,
      price: data.price,
      isFree: data.isFree,
      description: data.description,
      limitBanner: data.limitBanner,
      tokenStake: +percentStake,
      tokenVote: +percentVote,
      tokenComment: +percentComment,
      tokenFree: +percentFree,
      tokenMarketing: +percentMarketing,
      tokenGas: +percentGas,
      rewardPerVot: +baseRewardPerVot,
      rewardPerComment: +baseRewardPerComment,
      limitMarketingPromote: data.limitMarketingPromote,
      isDownload: data.isDownload,
      isViewChart: data.isViewChart,
      isOpenApi: data.isOpenApi,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newCreatePackage.save()

    // Connect to smart contract
    if (process.env.PACKAGE_ADDRESS != "") {
      const adminPortion = percentFree + percentMarketing + percentGas
      const createPackageContract: any = await createPackageInContact(
        newCreatePackage._id.toString(),
        +percentVote,
        +percentComment,
        +percentStake,
        +adminPortion,
        +baseRewardPerVot,
        +baseRewardPerComment
      )
      if (createPackageContract) {
        if (createPackageContract.status !== true) {
          await PackageModel.deleteOne({ _id: newCreatePackage._id })
          await validatePackage(createPackageContract.message)
        }
      } else {
        await PackageModel.deleteOne({ _id: newCreatePackage._id })
        throw `Smart contract ERROR!`
      }
    }

    await VotingContestModel.updateMany({
      _id: {
        $in: data.contest
      }
    },
      {
        package: newCreatePackage._id
      }
    )

    return {
      message: `The package was created successfully.`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listVotingContest,
  detailVotingContest,
  pullVotingContest,
  updateVotingContest,
  getDateWeek,
  createVotingContest,
  getDateMonth,
  getDateThreeMonth,
  createVotingContestByDate,
  createVotingContestPackage
}