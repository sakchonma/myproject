import IcoTempModel from "../../models/icoTemp"
import ProfileModel from "../../models/profile"
import IcoTempTeamAndAdvisorModel from "../../models/icoTempTeamAndAdvisor"
import IcoTeamAndAdvisorModel from "../../models/icoTeamAndAdvisor"
import {
  STATUSAPPROVE
} from "../../consts/project"
import {
  checkApprove,
} from "../../utils/project/projectTemp"
import {
  checkTypeSocial,
  setIcoTeamAndAdvisor
} from "../../utils/ico/icoTeamAndAdvisor"
import {
  updateTeamAndAdvisorIndex
} from "../../helpers/ico"
import {
  loggerHistoryProduct
} from "../../middlewares/log"
import {
  ICreateIcoTeamAndAdvisor,
  IUpdateIcoTeamAndAdvisor,
  IDeleteIcoTeamAndAdvisor,
  IDetailIcoTeamAndAdvisor,
  IIcoTeamAndAdvisorTempList,
  IQueryListTemp,
  IUpdateStatusIcoTeamAndAdvisor
} from "../../types/icoTemAndAdvisor"

const createIcoTeamAndAdvisorTemp = async (data: ICreateIcoTeamAndAdvisor) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (!await checkTypeSocial(data.contacts)) {
      throw `TypeSocial is wrong`
    }
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }
    const checkIcoTemp = await IcoTempModel.findOne({
      _id: data.icoTempId
    })
    if (!checkIcoTemp) {
      throw `icoTemp is wrong`
    }
    await updateTeamAndAdvisorIndex(data.icoTempId, data.index)
    const newIcoTeamAndAdvisor: any = new IcoTempTeamAndAdvisorModel({
      profile: profileData._id,
      icoTemp: data.icoTempId,
      name: data.name,
      profileImg: data.profileImg,
      position: data.position,
      contacts: data.contacts,
      index: data.index,
      createdAt: dateTime,
      updatedAt: dateTime,
      statusApprove: data.statusApprove,
    })
    await newIcoTeamAndAdvisor.save()
    await loggerHistoryProduct({
      profileId: newIcoTeamAndAdvisor.profile,
      icoTempId: newIcoTeamAndAdvisor.icoTemp,
      action: "create",
      icoTempTeamAndAdvisor: newIcoTeamAndAdvisor._id,
      status: data.statusApprove.toString(),
      event: "icoteamAndAdvisor"
    })
    return {
      data: {
        _id: newIcoTeamAndAdvisor._id,
        icoTemp: newIcoTeamAndAdvisor.icoTemp,
        name: newIcoTeamAndAdvisor.name,
        profileImg: newIcoTeamAndAdvisor.profileImg,
        position: newIcoTeamAndAdvisor.position,
        contacts: newIcoTeamAndAdvisor.contacts,
        index: newIcoTeamAndAdvisor.index,
        statusApprove: newIcoTeamAndAdvisor.statusApprove,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateIcoTeamAndAdvisorTemp = async (data: IUpdateIcoTeamAndAdvisor) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const dateTime = new Date().getTime()
    const checkIcoTeamAndAdvisor = await IcoTempTeamAndAdvisorModel.findOne({
      _id: data.icoTempTeamAndAdvisorId,
      profile: profileData._id,
    })
    if (!checkIcoTeamAndAdvisor) {
      throw `Team Advisor is not found`
    }
    if (!await checkTypeSocial(data.contacts)) {
      throw `TypeSocial is wrong`
    }
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }

    await updateTeamAndAdvisorIndex(checkIcoTeamAndAdvisor.icoTemp, data.index, checkIcoTeamAndAdvisor._id)
    const resultUpdate: any = await IcoTempTeamAndAdvisorModel.findOneAndUpdate({
      _id: data.icoTempTeamAndAdvisorId
    }, {
      profile: profileData._id,
      name: data.name,
      profileImg: data.profileImg,
      position: data.position,
      contacts: data.contacts,
      updatedAt: dateTime,
      statusApprove: data.statusApprove,
      index: data.index,
    }, {
      returnOriginal: false
    })

    //sync to IcoTeamAndAdvisor
    if (resultUpdate.index !== data.index) {
      await IcoTeamAndAdvisorModel.findOneAndUpdate({
        icoTempTeamAndAdvisor: data.icoTempTeamAndAdvisorId
      }, {
        index: data.index,
      })
    }
    await loggerHistoryProduct({
      profileId: resultUpdate.profile,
      icoTempId: resultUpdate.icoTemp,
      action: "update",
      tempTeamAndAdvisor: resultUpdate._id,
      status: data.statusApprove.toString(),
      event: "icoteamAndAdvisor"
    })
    return {
      data: {
        _id: resultUpdate._id,
        icoTemp: resultUpdate.icoTemp,
        name: resultUpdate.name,
        profileImg: resultUpdate.profileImg,
        position: resultUpdate.position,
        contacts: resultUpdate.contacts,
        index: data.index,
        statusApprove: resultUpdate.statusApprove,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteIcoTeamAndAdvisorTemp = async (data: IDeleteIcoTeamAndAdvisor) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }
    const checkTeamAndAdvisor = await IcoTempTeamAndAdvisorModel.findOne({
      _id: data.icoTempTeamAndAdvisorId,
      profile: profileData._id,
    })
    if (!checkTeamAndAdvisor) {
      throw `team advisor is not found`
    }
    const resultUpdate: any = await IcoTempTeamAndAdvisorModel.findOneAndUpdate({
      _id: data.icoTempTeamAndAdvisorId
    }, {
      statusApprove: STATUSAPPROVE[1],
      wantDelete: true,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })
    await loggerHistoryProduct({
      profileId: resultUpdate.profile,
      icoTempId: resultUpdate.icoTemp,
      action: "delete",
      tempTeamAndAdvisor: resultUpdate._id,
      status: resultUpdate.statusApprove.toString(),
      event: "icoteamAndAdvisor"
    })
    return {
      data: {
        _id: resultUpdate._id,
        icoTemp: resultUpdate.icoTemp,
        name: resultUpdate.name,
        profileImg: resultUpdate.profileImg,
        position: resultUpdate.position,
        contacts: resultUpdate.contacts,
        statusApprove: resultUpdate.statusApprove,
        index: resultUpdate.index,
        wantDelete: resultUpdate.wantDelete,
        isDelete: false
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailIcoTeamAndAdvisorTemp = async (data: IDetailIcoTeamAndAdvisor) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const detailIco = await IcoTempTeamAndAdvisorModel.findOne({ _id: data.icoTempTeamAndAdvisorId, profile: profileData._id })
    return {
      data: detailIco
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listIcoTeamAndAdvisorTemp = async (data: IIcoTeamAndAdvisorTempList) => {
  try {
    let query: IQueryListTemp = {}
    let page = 0
    let sort = data.sort ? data.sort : '-index'

    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (
      data &&
      profileData
    ) {
      query.profile = profileData._id
    }

    if (
      data &&
      data.icoTempId
    ) {
      query.icoTemp = data.icoTempId
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await IcoTempTeamAndAdvisorModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await IcoTempTeamAndAdvisorModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setIcoTeamAndAdvisor(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStatusIcoTeamAndAdvisorTemp = async (data: IUpdateStatusIcoTeamAndAdvisor) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    if (data.arrayIcoTeamAndAdvisorId.length !== data.statusApprove.length) {
      throw `arrayIcoTeamAndAdvisorId length and statusApprove length must be equal`
    }

    const dateTime = new Date().getTime()
    let arrayUpdateStatus = []
    for (let index = 0; index < data.arrayIcoTeamAndAdvisorId.length; index++) {
      const checkIcoTeamAndAdvisor = await IcoTempTeamAndAdvisorModel.findOne({
        _id: data.arrayIcoTeamAndAdvisorId[index],
        profile: profileData._id,
      }).populate({
        path: "icoTemp"
      })
      if (!checkIcoTeamAndAdvisor) {
        throw `One of TeamAndAdvisor _id in array is not found`
      }
      if (!(data.statusApprove[index] == STATUSAPPROVE[0] || data.statusApprove[index] == STATUSAPPROVE[1])) {
        throw `One of statusApprove in array is wrong`
      }

      const resultUpdated = await IcoTempTeamAndAdvisorModel.findOneAndUpdate({
        _id: data.arrayIcoTeamAndAdvisorId[index]
      }, {
        statusApprove: data.statusApprove[index],
        updatedAt: dateTime,
      }, { new: true })

      arrayUpdateStatus.push({
        _id: resultUpdated._id,
        statusApprove: resultUpdated.statusApprove,
      })
    }

    return {
      data: arrayUpdateStatus
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createIcoTeamAndAdvisorTemp,
  updateIcoTeamAndAdvisorTemp,
  deleteIcoTeamAndAdvisorTemp,
  detailIcoTeamAndAdvisorTemp,
  listIcoTeamAndAdvisorTemp,
  updateStatusIcoTeamAndAdvisorTemp,
}