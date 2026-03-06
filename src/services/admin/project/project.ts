import ProjectModel from "../../../models/project"
import ProfileModel from "../../../models/profile"
import {
  IProjectActive
} from "../../../types/project"


const setActiveProject = async (data: IProjectActive) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {
      const checkProject = await ProjectModel.findOne({
        _id: data.projectId
      })
      if (checkProject) {
        const resultUpdate: any = await ProjectModel.findOneAndUpdate({
          _id: data.projectId
        }, {
          active: data.active,
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
        return {
          data: {
            _id: resultUpdate._id,
            active: resultUpdate.active,
          }
        }
      } else {
        throw `project is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const setActiveAllProject = async (data: IProjectActive) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (profileData) {
      const resultUpdate = await ProjectModel.updateMany({}, { "$set": { "active": true } });

      return {
        data: {
          "message": "update all project to active success"
        }
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  setActiveProject,
  setActiveAllProject
}
