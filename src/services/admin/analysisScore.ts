import scoreSystemModel from "../../models/scoreSystem"
import {
  ICreateSystemScore,
  IDetailSystemScore
} from "../../types/analysisScore"

const createSystemScore = async (data: ICreateSystemScore) => {
  try {
    const dateTime = new Date().getTime()
    const checkProjectTemp = await scoreSystemModel.findOne({
      projectTemp: data.projectTempId,
    })
    if (checkProjectTemp) {
      throw `projectTemp already exists`
    }
    const system: any = new scoreSystemModel({
      projectTemp: data.projectTempId,
      //paper
      paper_tokenomis: data.paper_tokenomis,
      paper_introduction: data.paper_introduction,
      paper_team: data.paper_team,
      paper_roadmap: data.paper_roadmap,
      //roadmap
      roadmap_period: data.roadmap_period,
      roadmap_detail: data.roadmap_detail,
      roadmap_suitability: data.roadmap_suitability,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await system.save()
    return {
      data: system
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateSystemScore = async (data: ICreateSystemScore) => {
  try {
    const updateScore: any = await scoreSystemModel.findOneAndUpdate({
      projectTemp: data.projectTempId,
    }, {
      //paper
      paper_tokenomis: data.paper_tokenomis,
      paper_introduction: data.paper_introduction,
      paper_team: data.paper_team,
      paper_roadmap: data.paper_roadmap,
      //roadmap
      roadmap_period: data.roadmap_period,
      roadmap_detail: data.roadmap_detail,
      roadmap_suitability: data.roadmap_suitability,
      updatedAt: new Date().getTime(),
    }, {
      returnOriginal: false
    })
    return {
      data: updateScore
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailSystemScore = async (data: IDetailSystemScore) => {
  try {
    const detail: any = await scoreSystemModel.findOne({
      projectTemp: data.projectTempId,
    }, {
      //paper
      paper_tokenomis: 1,
      paper_introduction: 1,
      paper_team: 1,
      paper_roadmap: 1,
      //roadmap
      roadmap_period: 1,
      roadmap_detail: 1,
      roadmap_suitability: 1,
    })
    return {
      data: detail
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export {
  createSystemScore,
  updateSystemScore,
  detailSystemScore
}