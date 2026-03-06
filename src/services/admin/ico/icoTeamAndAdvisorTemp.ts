import IcoTempModel from "../../../models/icoTemp"
import IcoTempTeamAndAdvisorModel from "../../../models/icoTempTeamAndAdvisor"
import IcoTeamAndAdvisorModel from "../../../models/icoTeamAndAdvisor"
import {
  IApprove,
  IDetailIcoTeamAndAdvisor,
  IIcoTeamAndAdvisorTempList,
  IQueryListTemp
} from "../../../types/icoTemAndAdvisor"
import {
  checkTypeSocial,
  setIcoTeamAndAdvisor
} from "../../../utils/ico/icoTeamAndAdvisor"
import {
  checkApprove
} from "../../../utils/project/projectTemp"
import {
  STATUSAPPROVE
} from "../../../consts/project"
import {
  loggerHistoryProduct
} from "../../../middlewares/log"

const approveIcoTeamAndAdvisorTemp = async (data: IApprove) => {
  try {
    if (data.arrayIcoTeamAndAdvisorId.length !== data.statusApprove.length) {
      throw `arrayIcoTeamAndAdvisorId length and statusApprove length must be equal`
    }
    const dateTime = new Date().getTime()
    let arrayUpdateIcoTeamAndAdvisor = []
    for (let index = 0; index < data.arrayIcoTeamAndAdvisorId.length; index++) {
      const teamAndAdvisorId = data.arrayIcoTeamAndAdvisorId[index]
      const statusApprove = data.statusApprove[index]
      if (!await checkApprove(statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkDataTeamAndAdvisor = await IcoTempTeamAndAdvisorModel.findOne({
        _id: teamAndAdvisorId
      }).populate({
        path: "icoTemp"
      })
      if (!checkDataTeamAndAdvisor) {
        throw `One of TeamAndAdvisor _id in array is not found`
      }
      if (!checkDataTeamAndAdvisor.icoTemp.ico) {
        throw `One of icoTeamAndAdvisorId's ICO is not approve`
      }
      if (statusApprove == STATUSAPPROVE[3]) {
        if (checkDataTeamAndAdvisor.wantDelete == true) {
          await IcoTempTeamAndAdvisorModel.deleteOne({
            _id: teamAndAdvisorId
          })
          if (checkDataTeamAndAdvisor.icoTeamAndAdvisor) {
            await IcoTeamAndAdvisorModel.deleteOne({
              _id: checkDataTeamAndAdvisor.icoTeamAndAdvisor
            })
          }
        } else {
          if (checkDataTeamAndAdvisor.icoTeamAndAdvisor) {
            const newTeamAndAdvisor = await IcoTeamAndAdvisorModel.findOneAndUpdate({
              _id: checkDataTeamAndAdvisor.icoTeamAndAdvisor
            }, {
              profile: checkDataTeamAndAdvisor.profile,
              ico: checkDataTeamAndAdvisor.icoTemp.ico,
              icoTempTeamAndAdvisor: checkDataTeamAndAdvisor._id,
              name: checkDataTeamAndAdvisor.name,
              profileImg: checkDataTeamAndAdvisor.profileImg,
              position: checkDataTeamAndAdvisor.position,
              contacts: checkDataTeamAndAdvisor.contacts,
              index: checkDataTeamAndAdvisor.index,
              updatedAt: dateTime,
            }, { new: true })
          } else {
            const newTeamAndAdvisor = new IcoTeamAndAdvisorModel({
              profile: checkDataTeamAndAdvisor.profile,
              ico: checkDataTeamAndAdvisor.icoTemp.ico,
              icoTempTeamAndAdvisor: checkDataTeamAndAdvisor._id,
              name: checkDataTeamAndAdvisor.name,
              profileImg: checkDataTeamAndAdvisor.profileImg,
              position: checkDataTeamAndAdvisor.position,
              contacts: checkDataTeamAndAdvisor.contacts,
              index: checkDataTeamAndAdvisor.index,
              createdAt: dateTime,
              updatedAt: dateTime,
            })
            await newTeamAndAdvisor.save()
            await IcoTempTeamAndAdvisorModel.findOneAndUpdate({
              _id: teamAndAdvisorId
            }, {
              icoTeamAndAdvisor: newTeamAndAdvisor._id,
              updatedAt: dateTime,
            })
          }

        }
      }
      const updateTeamAndAdvisor = await IcoTempTeamAndAdvisorModel.findOneAndUpdate({
        _id: teamAndAdvisorId
      }, {
        statusApprove: statusApprove,
        wantDelete: statusApprove == STATUSAPPROVE[2] ? false : checkDataTeamAndAdvisor.wantDelete,
        updatedAt: dateTime,
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        profileId: checkDataTeamAndAdvisor.profile,
        icoTempId: checkDataTeamAndAdvisor.icoTemp,
        action: "admin checked",
        icoTempTeamAndAdvisor: checkDataTeamAndAdvisor._id,
        status: checkDataTeamAndAdvisor.statusApprove.toString(),
        event: "icoteamAndAdvisor",
        text: data.text
      })
      arrayUpdateIcoTeamAndAdvisor.push({
        _id: checkDataTeamAndAdvisor._id,
        ico: checkDataTeamAndAdvisor.icoTemp.ico,
        icoTemp: checkDataTeamAndAdvisor.icoTemp._id,
        icoTeamAndAdvisor: updateTeamAndAdvisor ? updateTeamAndAdvisor.icoTeamAndAdvisor : null,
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
    if (arrayUpdateIcoTeamAndAdvisor.length > 0) {
      await IcoTempModel.updateOne({
        _id: arrayUpdateIcoTeamAndAdvisor[0].icoTemp._id
      }, {
        rejectMessage: data.text,
        updatedAt: dateTime
      },
      )
    }
    return {
      data: arrayUpdateIcoTeamAndAdvisor
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailIcoTeamAndAdvisorTemp = async (data: IDetailIcoTeamAndAdvisor) => {
  try {
    try {
      const detailIco = await IcoTempTeamAndAdvisorModel.findOne({ _id: data.icoTempTeamAndAdvisorId })
      return {
        data: detailIco
      }
    } catch (error: any) {
      throw error.message ? error.message : error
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

export {
  approveIcoTeamAndAdvisorTemp,
  detailIcoTeamAndAdvisorTemp,
  listIcoTeamAndAdvisorTemp,
}