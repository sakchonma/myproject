import TempTeamAndAdvisorModel from "../models/tempTeamAndAdvisor"
import TeamAndAdvisorModel from "../models/teamAndAdvisor"
import ProfileModel from "../models/profile"
import ProjectTempModel from "../models/projectTemp"
import {
  checkApprove,
  setTeamAndAdvisor
} from "../utils/project/projectTemp"
import {
  checkTypeSocial
} from "../utils/teamAndAdvisor"
import {
  STATUSAPPROVE
} from "../consts/project"
import {
  ICreateTeamAndAdvisor,
  IUpdateTeamAndAdvisor,
  ITeamAndAdvisorTempList,
  IQueryListTemp,
  IDeleteTeamAndAdvisor
} from "../types/teamAndAdvisor"
import {
  loggerHistoryProduct
} from "../middlewares/log"
import {
  checkUrlImage,
  checkContacts
} from "../helpers/validateFunction"

const createTeamAndAdvisor = async (data: ICreateTeamAndAdvisor) => {
  try {
    await checkUrlImage(data.profileImg.toString())
    await checkContacts(data.contacts)
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {
      if (!await checkTypeSocial(data.contacts)) {
        throw `TypeSocial is wrong`
      }
      if (!await checkApprove(data.statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkProjecTemp = await ProjectTempModel.findOne({
        _id: data.projectTempId
      })
      if (!checkProjecTemp) {
        throw `projectTemp is wrong`
      }
      const newTeamAndAdvisor: any = new TempTeamAndAdvisorModel({
        profile: profileData._id,
        projectTemp: data.projectTempId,
        name: data.name,
        profileImg: data.profileImg,
        position: data.position,
        contacts: data.contacts,
        index: data.index,
        createdAt: dateTime,
        updatedAt: dateTime,
        statusApprove: data.statusApprove,
      })
      await newTeamAndAdvisor.save()
      await loggerHistoryProduct({
        profileId: newTeamAndAdvisor.profile,
        projectTempId: newTeamAndAdvisor.projectTemp,
        action: "create",
        tempTeamAndAdvisor: newTeamAndAdvisor._id,
        status: data.statusApprove.toString(),
        event: "teamAndAdvisor"
      })
      return {
        data: {
          _id: newTeamAndAdvisor._id,
          projectTemp: newTeamAndAdvisor.projectTemp,
          name: newTeamAndAdvisor.name,
          profileImg: newTeamAndAdvisor.profileImg,
          position: newTeamAndAdvisor.position,
          contacts: newTeamAndAdvisor.contacts,
          index: newTeamAndAdvisor.index,
          statusApprove: newTeamAndAdvisor.statusApprove,
        }
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateTeamAndAdvisor = async (data: IUpdateTeamAndAdvisor) => {
  try {
    await checkUrlImage(data.profileImg.toString())
    await checkContacts(data.contacts)
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {

      const checkTeamAndAdvisor = await TempTeamAndAdvisorModel.findOne({
        _id: data.teamAndAdvisorId,
        profile: profileData._id,
      })
      if (checkTeamAndAdvisor) {
        if (!await checkTypeSocial(data.contacts)) {
          throw `TypeSocial is wrong`
        }
        if (!await checkApprove(data.statusApprove)) {
          throw `statusApprove is wrong`
        }
        const resultUpdate: any = await TempTeamAndAdvisorModel.findOneAndUpdate({
          _id: data.teamAndAdvisorId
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
        await loggerHistoryProduct({
          profileId: resultUpdate.profile,
          projectTempId: resultUpdate.projectTemp,
          action: "update",
          tempTeamAndAdvisor: resultUpdate._id,
          status: data.statusApprove.toString(),
          event: "teamAndAdvisor"
        })
        return {
          data: {
            _id: resultUpdate._id,
            projectTemp: resultUpdate.projectTemp,
            name: resultUpdate.name,
            profileImg: resultUpdate.profileImg,
            position: resultUpdate.position,
            contacts: resultUpdate.contacts,
            index: data.index,
            statusApprove: resultUpdate.statusApprove,
          }
        }
      } else {
        throw `Team Advisor is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listTeamAndAdvisor = async (data: ITeamAndAdvisorTempList) => {
  try {
    let query: IQueryListTemp = {}
    let page = 0
    let sort = data.sort ? data.sort : '-index'

    if (data.address != "") {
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
    }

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

const deleteTeamAndAdvisor = async (data: IDeleteTeamAndAdvisor) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {

      const checkTeamAndAdvisor = await TempTeamAndAdvisorModel.findOne({
        _id: data.teamAndAdvisorId,
        profile: profileData._id,
      })
      if (checkTeamAndAdvisor) {
        const checkTeamAndAdvisorApprove = await TeamAndAdvisorModel.findOne({
          tempTeamAndAdvisor: data.teamAndAdvisorId,
        })
        if (checkTeamAndAdvisorApprove) {
          const resultUpdate: any = await TempTeamAndAdvisorModel.findOneAndUpdate({
            _id: data.teamAndAdvisorId
          }, {
            statusApprove: STATUSAPPROVE[1],
            wantDelete: true,
            updatedAt: dateTime
          }, {
            returnOriginal: false
          })
          await loggerHistoryProduct({
            profileId: resultUpdate.profile,
            projectTempId: resultUpdate.projectTemp,
            action: "delete",
            tempTeamAndAdvisor: resultUpdate._id,
            status: resultUpdate.statusApprove.toString(),
            event: "teamAndAdvisor"
          })
          return {
            data: {
              _id: resultUpdate._id,
              projectTemp: resultUpdate.projectTemp,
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
        } else {
          if (data.wantDelete == true) {
            await TempTeamAndAdvisorModel.deleteOne({
              _id: data.teamAndAdvisorId
            })
            await loggerHistoryProduct({
              profileId: checkTeamAndAdvisor.profile,
              projectTempId: checkTeamAndAdvisor.projectTemp,
              action: "delete",
              tempTeamAndAdvisor: checkTeamAndAdvisor._id,
              status: STATUSAPPROVE[3].toString(),
              event: "teamAndAdvisor"
            })
            return {
              data: {
                _id: checkTeamAndAdvisor._id,
                projectTemp: checkTeamAndAdvisor.projectTemp,
                name: checkTeamAndAdvisor.name,
                profileImg: checkTeamAndAdvisor.profileImg,
                position: checkTeamAndAdvisor.position,
                contacts: checkTeamAndAdvisor.contacts,
                index: checkTeamAndAdvisor.index,
                statusApprove: checkTeamAndAdvisor.statusApprove,
                wantDelete: true,
                isDelete: true
              }
            }
          } else {
            const resultUpdate: any = await TempTeamAndAdvisorModel.findOneAndUpdate({
              _id: data.teamAndAdvisorId
            }, {
              wantDelete: true,
              updatedAt: dateTime
            }, {
              returnOriginal: false
            })
            await loggerHistoryProduct({
              profileId: resultUpdate.profile,
              projectTempId: resultUpdate.projectTemp,
              action: "delete",
              tempTeamAndAdvisor: resultUpdate._id,
              status: resultUpdate.statusApprove.toString(),
              event: "teamAndAdvisor"
            })
            return {
              data: {
                _id: resultUpdate._id,
                projectTemp: resultUpdate.projectTemp,
                name: resultUpdate.name,
                profileImg: resultUpdate.profileImg,
                position: resultUpdate.position,
                contacts: resultUpdate.contacts,
                index: resultUpdate.index,
                statusApprove: resultUpdate.statusApprove,
                wantDelete: resultUpdate.wantDelete,
                isDelete: false
              }
            }
          }

        }
      } else {
        throw `team advisor is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  createTeamAndAdvisor,
  updateTeamAndAdvisor,
  listTeamAndAdvisor,
  deleteTeamAndAdvisor
}