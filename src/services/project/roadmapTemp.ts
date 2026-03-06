import TempRoadmapModel from "../../models/tempRoadmap"
import RoadmapModel from "../../models/roadmap"
import ProfileModel from "../../models/profile"
import {
  checkApprove
} from "../../utils/project/projectTemp"
import {
  ICreateRoadmap,
  IUpdateRoadmap,
  IRoadmapTempList,
  IQueryTemp,
  IDeleteRoadmap
} from "../../types/roadmap"
import {
  STATUSAPPROVE,
  ROADMAP_CONFIG
} from "../../consts/project"
import {
  setRoadmap
} from "../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../middlewares/log"

const createRoadmap = async (data: ICreateRoadmap) => {
  try {
    const dateTime = new Date().getTime()
    // Check statusApprove must be one of constant ["Writing", "Pending", "Reject", "Approve"]
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    // Create new roadmap model then save to DB
    const newRoadmap: any = new TempRoadmapModel({
      profile: data.userId,
      projectTemp: data.projectTempId,
      header: data.header,
      title: data.title,
      description: data.description,
      index: data.index,
      isSuccess: data.isSuccess,
      startDate: data.startDate,
      createdAt: dateTime,
      updatedAt: dateTime,
      statusApprove: data.statusApprove,
    })
    await newRoadmap.save()
    await loggerHistoryProduct({
      profileId: newRoadmap.profile,
      projectTempId: newRoadmap.projectTemp,
      action: "create",
      tempRoadmapId: newRoadmap._id,
      status: data.statusApprove.toString(),
      event: "roadmap"
    })
    return {
      data: {
        _id: newRoadmap._id,
        header: newRoadmap.header,
        title: newRoadmap.title,
        description: newRoadmap.description,
        index: newRoadmap.index,
        isSuccess: newRoadmap.isSuccess,
        startDate: (new Date(newRoadmap.startDate)).getTime(),
        statusApprove: newRoadmap.statusApprove,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateRoadmap = async (data: IUpdateRoadmap) => {
  try {
    const dateTime = new Date().getTime()
    // Check statusApprove must be one of constant ["Writing", "Pending", "Reject", "Approve"]
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    // Find roadmap by roadmap _id and profile
    const checkRoadmap = await TempRoadmapModel.findOne({
      _id: data.roadmapId,
      profile: data.userId,
    })
    // Throw error if not found roadmap in DB
    if (!checkRoadmap) {
      throw `roadmap is not found`
    }
    // Update roadmap data by roadmapId in DB
    const resultUpdate: any = await TempRoadmapModel.findOneAndUpdate({
      _id: data.roadmapId
    }, {
      profile: data.userId,
      header: data.header,
      title: data.title,
      description: data.description,
      index: data.index,
      isSuccess: data.isSuccess,
      startDate: data.startDate,
      updatedAt: dateTime,
      statusApprove: data.statusApprove,
    }, {
      returnOriginal: false
    })
    await loggerHistoryProduct({
      profileId: resultUpdate.profile,
      projectTempId: resultUpdate.projectTemp,
      action: "update",
      tempRoadmapId: resultUpdate._id,
      status: data.statusApprove.toString(),
      event: "roadmap"
    })
    return {
      data: {
        _id: resultUpdate._id,
        header: resultUpdate.header,
        title: resultUpdate.title,
        description: resultUpdate.description,
        index: resultUpdate.index,
        isSuccess: resultUpdate.isSuccess,
        startDate: (new Date(resultUpdate.startDate)).getTime(),
        statusApprove: resultUpdate.statusApprove,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listRoadmap = async (data: IRoadmapTempList) => {
  try {
    // Declare variable for query page,sort,limit,skip
    let query: IQueryTemp = {}
    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : '-index'
    const limit = data.limit ? data.limit : ROADMAP_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    if (
      data &&
      data.projectTempId
    ) {
      query.projectTemp = data.projectTempId
    }
    // Count data to return
    const count: number = await TempRoadmapModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    // Find roadmap data then return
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

const deleteRoadmap = async (data: IDeleteRoadmap) => {
  try {
    const dateTime = new Date().getTime()
    const checkRoadmap = await TempRoadmapModel.findOne({
      _id: data.roadmapId,
      profile: data.userId,
    })
    if (!checkRoadmap) {
      throw `roadmap is not found`
    }
    const checkRoadmapApprove = await RoadmapModel.findOne({
      tempRoadmap: data.roadmapId,
    })

    let updatedField = {}
    if (checkRoadmapApprove) {
      updatedField = {
        statusApprove: STATUSAPPROVE[1],
        wantDelete: true,
        updatedAt: dateTime
      }
    } else {
      updatedField = {
        wantDelete: true,
        updatedAt: dateTime
      }
    }
    const resultUpdate: any = await TempRoadmapModel.findOneAndUpdate({
      _id: data.roadmapId
    }, updatedField, {
      new: true
    })
    await loggerHistoryProduct({
      profileId: resultUpdate.profile,
      projectTempId: resultUpdate.projectTemp,
      action: "delete",
      tempRoadmapId: resultUpdate._id,
      status: resultUpdate.statusApprove.toString(),
      event: "roadmap"
    })
    return {
      data: {
        _id: resultUpdate._id,
        header: resultUpdate.header,
        title: resultUpdate.title,
        description: resultUpdate.description,
        index: resultUpdate.index,
        isSuccess: resultUpdate.isSuccess,
        startDate: (new Date(resultUpdate.startDate)).getTime(),
        statusApprove: resultUpdate.statusApprove,
        wantDelete: resultUpdate.wantDelete,
        isDelete: false
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createRoadmap,
  updateRoadmap,
  listRoadmap,
  deleteRoadmap
}