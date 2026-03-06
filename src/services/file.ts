import { getDataJson, uploadToS3, uploadToStorageProvider } from "../helpers/fileManagement"
import { S3PATH } from "../consts/s3Path"
import { setFilesListUpdateAdminResponse } from "../utils/files"
import { AWS_URL_OLD, AWS_URL_LATEST } from "../consts/urlPath"
import ArticleModel from "../models/article"
import BannerModel from "../models/banner"
import BetTournamentModel from "../models/betTournament"
import BlogProjectModel from "../models/blogProject"
import FileModel from "../models/file"
import IcoModel from "../models/ico"
import IcoTeamAndAdvisorModel from "../models/icoTeamAndAdvisor"
import IcoTempModel from "../models/icoTemp"
import IcoTempTeamAndAdvisorModel from "../models/icoTempTeamAndAdvisor"
import PartnerModel from "../models/partner"
import ProfileJudgesModel from "../models/profileJudges"
import ProfileModel from "../models/profile"
import ProjectPriceExchangeDetailModel from "../models/projectPriceExchangeDetail"
import ProjectModel from "../models/project"
import ProjectTempModel from "../models/projectTemp"
import TeamAndAdvisorModel from "../models/teamAndAdvisor"
import TempArticleModel from "../models/tempArticle"
import TempPartnerModel from "../models/tempPartner"
import TempTeamAndAdvisorModel from "../models/tempTeamAndAdvisor"
import UploadFolderModel from "../models/uploadFolder"
import { TournamentDetail as TournamentDetailModel } from "../models/tournamentDetail"
import { MAX_SIZE_IMAGE, MAX_SIZE_PDF, IMAGE_EXTENSIONS, TYPE_MEDIA } from '../consts/file'
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const uploadFileToProfile = async (id: string, file: any) => {
  try {
    const profileInfo = await ProfileModel.findOne({ address: id })
    if (!profileInfo) {
      throw `User data not found`
    }
    if (!file) {
      throw `need to upload file`
    }

    const isSupport = isSupportFile(file)
    if (!isSupport) {
      throw `This file type is not supported.`
    }

    if (isImageFile(file)) {
      if (file.files.size > MAX_SIZE_IMAGE) {
        throw `The file could not be uploaded because it was too large.`
      }
    } else if (isPdfFile(file)) {
      if (file.files.size > MAX_SIZE_PDF) {
        throw `The file could not be uploaded because it was too large.`
      }
    }

    const { location } = await uploadToStorageProvider(
      file,
      S3PATH.PROFILE.PATH,
      id)
    return {
      data: {
        image: location
      }
    };
  } catch (err) {
    throw err
  }
}

const uploadFileToS3 = async (id: string, folder: string, file: any) => {
  try {
    if (!file) {
      throw `Need file to upload.`
    }
    if (!id || !folder) {
      throw `Need folder to upload.`
    }
    const typeFile = isFileValid(file)

    if (typeFile === true) {
      const maxSizeImg = 10485760
      if (file.files.size > maxSizeImg) {
        throw `The file could not be uploaded because it was too large.`
      }
    } else {
      const maxSizeFile = 104857600
      if (file.files.size > maxSizeFile) {
        throw `The file could not be uploaded because it was too large.`
      }
    }

    let folderId = null
    let fileExtension = (file && file.files && file.files.name) ? file.files.name.split(".")[file.files.name.split(".").length - 1] : null
    let mediaType = null
    if (IMAGE_EXTENSIONS.includes(fileExtension.toLowerCase())) {
      mediaType = TYPE_MEDIA[0]
    } else if (fileExtension == "pdf" || fileExtension == "PDF") {
      mediaType = [1]
    } else {
      mediaType = [2]
    }
    const dateTime = new Date().getTime()
    const checkFolder = await UploadFolderModel.findOne({ name: folder }).select({ _id: 1, name: 1 }).lean()
    if (checkFolder) {
      folderId = checkFolder._id
    } else {
      const newFolderId = new ObjectId()
      const newUploadFolder = new UploadFolderModel({
        _id: newFolderId,
        name: folder,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newUploadFolder.save()
      folderId = newFolderId
    }

    const { location } = await uploadToStorageProvider(
      file,
      folder,
      id,
      folderId,
      fileExtension,
      mediaType
    )
    return {
      data: {
        url: location
      }
    }
  } catch (err) {
    throw err
  }
}

const getFileFromS3 = async (
  folder: string,
) => {
  try {
    if (!folder) {
      throw `need to Folder file`
    }
    const data = await getDataJson(folder)
    return {
      data: await setFilesListUpdateAdminResponse(data)
    }

  } catch (err) {
    throw err
  }
}

const isFileValid = (file: any) => {
  const type = file.files.name.split(".").pop()
  const validTypes = ["jpg", "jpeg", "png", "svg", "webp", "pdf"]
  if (validTypes.indexOf(type) === -1) {
    return false
  }
  return true
}

const isImageFile = (file: any) => {
  const type = file.files.name.split(".").pop()
  const validTypes = ["gif", "jpg", "jpeg", "png"]
  if (validTypes.indexOf(type) === -1) {
    return false
  }
  return true
}

const isPdfFile = (file: any) => {
  const type = file.files.name.split(".").pop()
  const validTypes = ["pdf"]
  if (validTypes.indexOf(type) === -1) {
    return false
  }
  return true
}

const isSupportFile = (file: any) => {
  const type = file.files.name.split(".").pop()
  const validTypes = ["jpg", "jpeg", "png", "gif", "pdf"]
  if (validTypes.indexOf(type) === -1) {
    return false
  }
  return true
}

const changeUrlName = async (data: any) => {
  try {
    var result = []
    var model = null
    switch (data.tableName) {
      case "articles":
        model = ArticleModel
        result = await ArticleModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "banners":
        model = BannerModel
        result = await BannerModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "bettournaments":
        model = BetTournamentModel
        result = await BetTournamentModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "blogprojects":
        model = BlogProjectModel
        result = await BlogProjectModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "files":
        model = FileModel
        result = await FileModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "icos":
        model = IcoModel
        result = await IcoModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "icoteamandadvisors":
        model = IcoTeamAndAdvisorModel
        result = await IcoTeamAndAdvisorModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "icotemps":
        model = IcoTempModel
        result = await IcoTempModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "icotempteamandadvisors":
        model = IcoTempTeamAndAdvisorModel
        result = await IcoTempTeamAndAdvisorModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "partners":
        model = PartnerModel
        result = await PartnerModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "profilejudges":
        model = ProfileJudgesModel
        result = await ProfileJudgesModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "profiles":
        model = ProfileModel
        result = await ProfileModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "projectpriceexchangedetails":
        model = ProjectPriceExchangeDetailModel
        result = await ProjectPriceExchangeDetailModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "projects":
        model = ProjectModel
        result = await ProjectModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "projecttemps":
        model = ProjectTempModel
        result = await ProjectTempModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "teamandadvisors":
        model = TeamAndAdvisorModel
        result = await TeamAndAdvisorModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "temparticles":
        model = TempArticleModel
        result = await TempArticleModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "temppartners":
        model = TempPartnerModel
        result = await TempPartnerModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "tempteamandadvisors":
        model = TempTeamAndAdvisorModel
        result = await TempTeamAndAdvisorModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
      case "tournamentdetails":
        model = TournamentDetailModel
        result = await TournamentDetailModel.find({}).select({ _id: 1, [data.fieldName]: 1 })
        break;
    }
    for (let index = 0; index < result.length; index++) {
      if (result[index][data.fieldName]) {
        result[index][data.fieldName] = (result[index][data.fieldName]).replace(data.oldText, data.newText)
        await model.updateOne(
          { _id: result[index]._id },
          { [data.fieldName]: result[index][data.fieldName] }
        )
      }
    }
    return {
      data: {
        result
      }
    }
  } catch (err) {
    throw err
  }
}

const createAllUploadFolder = async () => {
  try {
    const uniqueFolderNames = await FileModel.aggregate([
      {
        $project: {
          firstKeyPart: {
            $arrayElemAt: [{ $split: ['$key', '/'] }, 0],
          },
        },
      },
      {
        $group: {
          _id: '$firstKeyPart',
        },
      },
      {
        $project: {
          _id: 0,
          folderName: '$_id',
        },
      },
    ]);

    for (let index = 0; index < uniqueFolderNames.length; index++) {
      const existingUploadFolder = await UploadFolderModel.findOne({ name: uniqueFolderNames[index].folderName });
      if (!existingUploadFolder && uniqueFolderNames[index].folderName) {
        const dateTime = new Date().getTime()
        const newUploadFolder: any = new UploadFolderModel({
          name: uniqueFolderNames[index].folderName,
          createdAt: dateTime,
          updatedAt: dateTime,
        })
        await newUploadFolder.save()
      }
    }

    return uniqueFolderNames
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateFileFolder = async () => {
  try {
    const uploadFolders = await UploadFolderModel.find({}).select({ _id: 1, name: 1 }).lean();

    for (const uploadFolder of uploadFolders) {
      const filesToUpdate = await FileModel.find({ key: { $regex: `^${uploadFolder.name}/` } });

      if (filesToUpdate.length > 0) {
        await FileModel.updateMany(
          { _id: { $in: filesToUpdate.map((file) => file._id) } },
          { folder: uploadFolder._id }
        );
        console.log(`Updated folder for files: ${uploadFolder.name}, FolderId : ${uploadFolder._id}, Count: ${filesToUpdate.length}`);
      }
    }
    return uploadFolders
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const migrateAllFileFolder = async () => {
  try {
    await createAllUploadFolder()
    const folders = await updateFileFolder()
    return {
      data: {
        folders,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const migrateMediaTypeAndExtension = async () => {
  try {
    await FileModel.aggregate([
      {
        $project: {
          _id: 1,
          mediaType: {
            $switch: {
              branches: [
                {
                  case: { $in: [{ $toLower: { $arrayElemAt: [{ $split: ['$key', '.'] }, -1] } }, ['png', 'jpeg', 'jpg', 'webp', 'svg']] },
                  then: 'image',
                },
                {
                  case: { $eq: [{ $toLower: { $arrayElemAt: [{ $split: ['$key', '.'] }, -1] } }, 'pdf'] },
                  then: 'pdf',
                },
              ],
              default: 'other',
            },
          },
          fileExtension: {
            $toLower: { $arrayElemAt: [{ $split: ['$key', '.'] }, -1] }
          }
        },
      },
      {
        $merge: {
          into: 'files',
          whenMatched: 'merge',
          whenNotMatched: 'insert',
        },
      },
    ]);

    return {
      status: "All files has been updated"
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  uploadFileToProfile,
  uploadFileToS3,
  getFileFromS3,
  changeUrlName,
  createAllUploadFolder,
  updateFileFolder,
  migrateAllFileFolder,
  migrateMediaTypeAndExtension,
}