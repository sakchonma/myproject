
import HighlightModel from "../../../models/projectHighlight"
import ProjectModel from "../../../models/project"
import {
  IHighlight,
  IHighlightSwap,
  IHighlightList
} from "../../../types/project"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const addHighlight = async (data: IHighlight) => {
  try {
    const dateTime = new Date().getTime()
    const checkProject = await ProjectModel.findOne({
      _id: data.projectId
    })
    if (!checkProject) {
      throw `project not found`
    }
    const checkDupProject = await HighlightModel.findOne({
      project: checkProject._id,
    })
    if (checkDupProject) {
      throw `project is duplicate`
    }
    const countHL = await HighlightModel.countDocuments({})
    const resultHighlight: any = new HighlightModel({
      project: checkProject._id,
      index: countHL,
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await resultHighlight.save()
    const listHighlight = await HighlightModel.find({}).sort({ index: 1 })
    return {
      data: listHighlight
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const removeHighlight = async (data: IHighlight) => {
  try {
    const checkProject = await ProjectModel.findOne({
      _id: data.projectId
    })
    if (!checkProject) {
      throw `project not found`
    }
    await HighlightModel.deleteOne({
      project: checkProject._id,
    })
    const listHighlight = await HighlightModel.find({}).sort({ index: 1 })
    let bulk = await HighlightModel.collection.initializeUnorderedBulkOp();
    for (let index = 0; index < listHighlight.length; index++) {
      bulk.find({
        _id: ObjectId(listHighlight[index]._id),
        active: true
      }).updateOne({
        $set: {
          index: index,
        }
      })
      listHighlight[index].index = index
    }
    await bulk.execute()
    const listHighlightResult = await HighlightModel.find({}).sort({ index: 1 })
    return {
      data: listHighlightResult
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const swapHighlight = async (data: Array<IHighlightSwap>) => {
  try {
    const dateTime = new Date()
    const processUpdate = async dataUpdate => {

      let bulk = await HighlightModel.collection.initializeUnorderedBulkOp();
      for (const item of dataUpdate) {
        const { projectId, index } = item
        bulk.find({
          project: ObjectId(projectId),
          active: true
        }).updateOne({
          $set: {
            index,
            updatedAt: dateTime
          }
        })
      }

      const result = await bulk.execute();
      return result;
    }
    await processUpdate(data)

    const listHighlight = await HighlightModel.find({}).sort({ index: 1 })
    return {
      data: listHighlight
    }
  } catch (error) {

  }
}

const listHighlight = async (data: IHighlightList) => {
  try {
    let page = 0
    const sort = data.sort ?
      JSON.parse('{"' + data.sort + '":1}')
      : {
        index: 1
      }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await HighlightModel.countDocuments({})

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await HighlightModel
      .find({})
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export {
  addHighlight,
  removeHighlight,
  swapHighlight,
  listHighlight
}