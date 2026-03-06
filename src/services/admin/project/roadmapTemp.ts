
import TempRoadmapModel from "../../../models/tempRoadmap"
import RoadmapModel from "../../../models/roadmap"
import {
  IRoadmapTempList,
  IQueryTemp,
  IApprove,
  IRoadmapSwap
} from "../../../types/roadmap"
import {
  ROADMAP_CONFIG,
  STATUSAPPROVE
} from "../../../consts/project"
import {
  setRoadmap,
  checkApprove
} from "../../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../../middlewares/log"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listRoadmap = async (data: IRoadmapTempList) => {
  try {
    let query: IQueryTemp = {}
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

    const limit = data.limit ? data.limit : ROADMAP_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await TempRoadmapModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await TempRoadmapModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setRoadmap(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const approveRoadmap = async (data: IApprove) => {
  try {
    let arrayUpdateRoadmap = []
    const checkProject = await TempRoadmapModel.findOne({
      _id: data.arrayRoadmapId[0]._id
    }).populate({
      path: "projectTemp"
    })
    if (!checkProject) {
      throw `roadmap not found`
    }
    if (!checkProject.projectTemp.project) {
      throw `project is not approve`
    }
    const dateTime = new Date().getTime()
    for (let index = 0; index < data.arrayRoadmapId.length; index++) {
      const roadmapId = data.arrayRoadmapId[index]._id
      const statusApprove = data.statusApprove[index]
      if (!await checkApprove(statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkDataRoadmap = await TempRoadmapModel.findOne({
        _id: roadmapId
      })
      if (statusApprove == STATUSAPPROVE[3]) {
        if (checkDataRoadmap.roadmap) {
          if (checkDataRoadmap.wantDelete == true) {
            await TempRoadmapModel.deleteOne({
              _id: roadmapId
            })
            await RoadmapModel.deleteOne({
              _id: checkDataRoadmap.roadmap
            })
          } else {
            const newRoadmap = await RoadmapModel.findOneAndUpdate({
              _id: checkDataRoadmap.roadmap
            }, {
              profile: checkDataRoadmap.profile,
              tempRoadmap: checkDataRoadmap._id,
              project: checkProject.projectTemp.project,
              header: checkDataRoadmap.header,
              title: checkDataRoadmap.title,
              description: checkDataRoadmap.description,
              index: checkDataRoadmap.index,
              isSuccess: checkDataRoadmap.isSuccess,
              startDate: checkDataRoadmap.startDate,
              updatedAt: dateTime,
            })
            await TempRoadmapModel.findOneAndUpdate({
              _id: roadmapId
            }, {
              roadmap: newRoadmap._id,
              updatedAt: dateTime,
            })
          }

        } else {
          const newRoadmap = new RoadmapModel({
            profile: checkDataRoadmap.profile,
            tempRoadmap: checkDataRoadmap._id,
            project: checkProject.projectTemp.project,
            header: checkDataRoadmap.header,
            title: checkDataRoadmap.title,
            description: checkDataRoadmap.description,
            index: checkDataRoadmap.index,
            isSuccess: checkDataRoadmap.isSuccess,
            startDate: checkDataRoadmap.startDate,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await newRoadmap.save()
          await TempRoadmapModel.findOneAndUpdate({
            _id: roadmapId
          }, {
            roadmap: newRoadmap._id,
            updatedAt: dateTime,
          })
        }
      }
      const updateRoadmap = await TempRoadmapModel.findOneAndUpdate({
        _id: roadmapId
      }, {
        statusApprove: statusApprove,
        wantDelete: statusApprove == STATUSAPPROVE[2] ? "false" : checkDataRoadmap.wantDelete,
        updatedAt: dateTime,
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        profileId: checkDataRoadmap.profile,
        projectTempId: checkDataRoadmap.projectTemp,
        action: "admin checked",
        tempRoadmapId: checkDataRoadmap._id,
        status: checkDataRoadmap.statusApprove.toString(),
        event: "roadmap",
        text: data.text
      })
      arrayUpdateRoadmap.push({
        _id: checkDataRoadmap._id,
        project: checkProject.projectTemp.project,
        roadmap: checkDataRoadmap.roadmap,
        title: checkDataRoadmap.title,
        description: checkDataRoadmap.description,
        index: checkDataRoadmap.index,
        isSuccess: checkDataRoadmap.isSuccess,
        startDate: (new Date(checkDataRoadmap.startDate)).getTime(),
        statusApprove: updateRoadmap ? updateRoadmap.statusApprove : "DELETE",
        wantDelete: checkDataRoadmap.wantDelete,
        isDelete: updateRoadmap ? false : true,
      })
    }
    return {
      data: arrayUpdateRoadmap
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const roadmapSwap = async (data: IRoadmapSwap) => {
  const dateTime = new Date()

  try {

    const processUpdate = async dataUpdate => {

      let bulk = await RoadmapModel.collection.initializeUnorderedBulkOp();
      for (const item of dataUpdate) {
        const { roadmapId, index } = item
        bulk.find({ _id: ObjectId(roadmapId)/*, active: true*/ }).updateOne({ $set: { index, updatedAt: dateTime } });
      }

      const result = await bulk.execute();
      return result;
    }

    await processUpdate(data.listRoadmap)

    const result = await roadmapSwapListServices()

    return {
      ...result
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

const roadmapSwapListServices = async () => {

  try {

    const result = await RoadmapModel
      .find({})
      .sort({ index: 1 })
      .select({
        title: 1,
        index: 1
      })
      .lean()

    return { data: result }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export {
  listRoadmap,
  approveRoadmap,
  roadmapSwap
}