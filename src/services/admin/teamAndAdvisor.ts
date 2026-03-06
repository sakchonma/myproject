import TempTeamAndAdvisorModel from "../../models/tempTeamAndAdvisor"
import TeamAndAdvisorModel from "../../models/teamAndAdvisor"
import {
  ITeamAndAdvisorTempList,
  IQueryListTemp,
  IApprove,
  ITeamAndAdvisorSwap
} from "../../types/teamAndAdvisor"
import {
  STATUSAPPROVE
} from "../../consts/project"
import {
  setTeamAndAdvisor,
  checkApprove
} from "../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../middlewares/log"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listTeamAndAdvisor = async (data: ITeamAndAdvisorTempList) => {
  try {
    let query: IQueryListTemp = {}
    let page = 0
    let sort = data.sort ? data.sort : '-index'

    if (
      data &&
      data.projectTempId
    ) {
      query.projectTemp = data.projectTempId
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await TempTeamAndAdvisorModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await TempTeamAndAdvisorModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setTeamAndAdvisor(result) : [],
    }
  } catch (error: any) {

    throw error.message ? error.message : error
  }
}

const approveTeamAndAdvisor = async (data: IApprove) => {
  try {
    let arrayUpdateTeamAndAdvisor = []
    const checkProject = await TempTeamAndAdvisorModel.findOne({
      _id: data.arrayTeamAndAdvisorId[0]._id
    }).populate({
      path: "projectTemp"
    })
    if (!checkProject) {
      throw `team advisor not found`
    }
    if (!checkProject.projectTemp.project) {
      throw `project is not approve`
    }
    const dateTime = new Date().getTime()
    for (let index = 0; index < data.arrayTeamAndAdvisorId.length; index++) {
      const teamAndAdvisorId = data.arrayTeamAndAdvisorId[index]._id
      const statusApprove = data.statusApprove[index]
      if (!await checkApprove(statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkDataTeamAndAdvisor = await TempTeamAndAdvisorModel.findOne({
        _id: teamAndAdvisorId
      })
      if (statusApprove == STATUSAPPROVE[3]) {
        if (checkDataTeamAndAdvisor.teamAndAdvisor) {
          if (checkDataTeamAndAdvisor.wantDelete == true) {
            await TempTeamAndAdvisorModel.deleteOne({
              _id: teamAndAdvisorId
            })
            await TeamAndAdvisorModel.deleteOne({
              _id: checkDataTeamAndAdvisor.teamAndAdvisor
            })
          } else {
            const newTeamAndAdvisor = await TeamAndAdvisorModel.findOneAndUpdate({
              _id: checkDataTeamAndAdvisor.teamAndAdvisor
            }, {
              profile: checkDataTeamAndAdvisor.profile,
              project: checkProject.projectTemp.project,
              tempTeamAndAdvisor: checkDataTeamAndAdvisor._id,
              name: checkDataTeamAndAdvisor.name,
              profileImg: checkDataTeamAndAdvisor.profileImg,
              position: checkDataTeamAndAdvisor.position,
              contacts: checkDataTeamAndAdvisor.contacts,
              index: checkDataTeamAndAdvisor.index,
              updatedAt: dateTime,
            })
            await TempTeamAndAdvisorModel.findOneAndUpdate({
              _id: teamAndAdvisorId
            }, {
              teamAndAdvisor: newTeamAndAdvisor._id,
              updatedAt: dateTime,
            })
          }
        } else {
          const newTeamAndAdvisor = new TeamAndAdvisorModel({
            profile: checkDataTeamAndAdvisor.profile,
            project: checkProject.projectTemp.project,
            tempTeamAndAdvisor: checkDataTeamAndAdvisor._id,
            name: checkDataTeamAndAdvisor.name,
            profileImg: checkDataTeamAndAdvisor.profileImg,
            position: checkDataTeamAndAdvisor.position,
            contacts: checkDataTeamAndAdvisor.contacts,
            index: checkDataTeamAndAdvisor.index,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await newTeamAndAdvisor.save()
          await TempTeamAndAdvisorModel.findOneAndUpdate({
            _id: teamAndAdvisorId
          }, {
            teamAndAdvisor: newTeamAndAdvisor._id,
            updatedAt: dateTime,
          })
        }
      }
      const updateTeamAndAdvisor = await TempTeamAndAdvisorModel.findOneAndUpdate({
        _id: teamAndAdvisorId
      }, {
        statusApprove: statusApprove,
        wantDelete: statusApprove == STATUSAPPROVE[2] ? "false" : checkDataTeamAndAdvisor.wantDelete,
        updatedAt: dateTime,
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        profileId: checkDataTeamAndAdvisor.profile,
        projectTempId: checkDataTeamAndAdvisor.projectTemp,
        action: "admin checked",
        tempTeamAndAdvisor: checkDataTeamAndAdvisor._id,
        status: checkDataTeamAndAdvisor.statusApprove.toString(),
        event: "teamAndAdvisor",
        text: data.text
      })
      arrayUpdateTeamAndAdvisor.push({
        _id: checkDataTeamAndAdvisor._id,
        project: checkProject.projectTemp.project,
        tempTeamAndAdvisor: checkDataTeamAndAdvisor._id,
        name: checkDataTeamAndAdvisor.name,
        profileImg: checkDataTeamAndAdvisor.profileImg,
        position: checkDataTeamAndAdvisor.position,
        contacts: checkDataTeamAndAdvisor.contacts,
        index: checkDataTeamAndAdvisor.index,
        statusApprove: updateTeamAndAdvisor ? updateTeamAndAdvisor.statusApprove : "DELETE",
        wantDelete: checkDataTeamAndAdvisor.wantDelete,
        isDelete: updateTeamAndAdvisor ? false : true,
      })
    }
    return {
      data: arrayUpdateTeamAndAdvisor
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const teamAndAdvisorSwap = async (data: ITeamAndAdvisorSwap) => {
  const dateTime = new Date()

  try {

    const processUpdate = async dataUpdate => {

      let bulk = await TeamAndAdvisorModel.collection.initializeUnorderedBulkOp();
      for (const item of dataUpdate) {
        const { teamAndAdvisorId, index } = item
        bulk.find({ _id: ObjectId(teamAndAdvisorId)/*, active: true*/ }).updateOne({ $set: { index, updatedAt: dateTime } });
      }

      const result = await bulk.execute();
      return result;
    }

    await processUpdate(data.listTeamAndAdvisor)

    const result = await teamAndAdvisorSwapListServices()

    return {
      ...result
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

const teamAndAdvisorSwapListServices = async () => {

  try {

    const result = await TeamAndAdvisorModel
      .find({})
      .sort({ index: 1 })
      .select({
        name: 1,
        index: 1
      })
      .lean()

    return { data: result }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export {
  listTeamAndAdvisor,
  approveTeamAndAdvisor,
  teamAndAdvisorSwap
}