import projectHistoryModel from "../models/projectHistory"
import {
  IProjectEvent,
} from "../types/projectTemp"
import {
  loggerError as loggerErrorWinston,
  loggerInfo as loggerInfoWinston
} from './winston'
import { IBlogEvent } from "../types/blogTemp"
import BlogHistoryModel from "../models/blogHistory"

export const loggerErrorApi = (res, status, error) => {
  try {
    if (process.env.PORT.toString() != '8089') {
      loggerErrorWinston(error, { meta: res.req.originalUrl })
      //winston log
    }
  } catch (error) {
    console.log(error)
  }
}

export const loggerErrorEmail = (status, error) => {
  try {
    if (process.env.PORT.toString() != '8089') {
      loggerErrorWinston(error, { meta: process.env.MAIL_USE })
      //winston log
    }
  } catch (error) {
    console.log(error)
  }
}

export const loggerErrorService = (error, meta) => {
  try {
    if (process.env.PORT.toString() != '8089') {
      loggerErrorWinston(error, { meta: meta })
      //winston log
    }
  } catch (error) {
    console.log(error)
  }
}

export const loggerInfoService = (text, meta) => {
  try {
    if (process.env.PORT.toString() != '8089') {
      loggerInfoWinston(text, { meta: meta })
      //winston log
    }
  } catch (error) {
    console.log(error)
  }
}

export const loggerInfoServiceNoDiscord = (text, meta) => {
  try {
    if (process.env.PORT.toString() != '8089') {
      loggerInfoWinston(text, { meta: meta })
      //winston log
    }
  } catch (error) {
    console.log(error)
  }
}

export const loggerHistoryProduct = async (data: IProjectEvent) => {
  try {
    const dateTime = new Date().getTime()
    const newEvent: any = new projectHistoryModel({
      projectTemp: data.projectTempId,
      icoTemp: data.icoTempId,
      action: data.action,
      tempPartner: data.tempPartnerId,
      tempRoadmap: data.tempRoadmapId,
      tempArticle: data.tempArticleId,
      tempTeamAndAdvisor: data.tempTeamAndAdvisor,
      icoTempTeamAndAdvisor: data.icoTempTeamAndAdvisor,
      profile: data.profileId,
      banner: data.bannerId,
      status: data.status,
      event: data.event,
      text: data.text,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newEvent.save()
  } catch (error) {
    console.log(error)
  }
}

export const loggerHistoryBlog = async (data: IBlogEvent) => {
  try {
    const dateTime = new Date().getTime()
    const newEvent: any = new BlogHistoryModel({
      blogTemp: data.blogTemp,
      blog: data.blog,
      profile: data.profile,
      action: data.action,
      status: data.status,
      event: data.event,
      text: data.text,
      blogComment: data.blogComment,
      statusBlog: data.statusBlog,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newEvent.save()
  } catch (error) {
    console.log(error)
  }
}

export const loggerWorkerService = (error, meta) => {
  try {
    if (process.env.PORT.toString() != '8089') {
      loggerErrorWinston(error, { meta: meta })
      //winston log
    }
  } catch (error) {
    console.log(error)
  }
}