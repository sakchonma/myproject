import aws from "aws-sdk"
import md5 from "md5"
import File from "../models/file"
import logger from "./log"
import { STORAGE_PROVIDER, OcsShareType } from '../consts/file'
import NextcloudClient from "nextcloud-link";

const client: NextcloudClient = new NextcloudClient({
  url: process.env.NEXTCLOUD_URL,
  username: process.env.NEXTCLOUD_USERNAME,
  password: process.env.NEXTCLOUD_PASSWORD
});

const S3_BUCKET = process.env.AWS_BUCKET_NAME

aws.config.update({
  signatureVersion: "v4",
  secretAccessKey: process.env.AWS_SECRET_ACCRESS_KEY,
  accessKeyId: process.env.AWS_ACCESS_KEY,
  region: process.env.AWS_REGION,
})

const s3 = new aws.S3()

// rename a file
const renameFile = (file, id) => md5(Date.now()) + "." + id

const buildFilePath = (file: any, path: string, id: string) => {
  return path + "/" + id + "/" + renameFile(file, id) + "." + file.files.name.split(".")[file.files.name.split(".").length - 1]
}

export const retrieveFolder = async (pathFolder: string) => {
  try {
    const splitFolder = pathFolder.split("/")
    splitFolder.pop()
    return `/${splitFolder.join("/")}`
  }
  catch (e) {
    throw e
  }
}

const buildFilePathMutiple = (
  file: any,
  path: string,
  type: string,
  key: string
) => {
  return path + "/" + key + "/" + type + "/" + file.files.name;
}

const upload = async (params: any, folderData: any) => {
  try {
    const upload: any = await s3
      .upload(params, (err, data) => {
        if (err) {
          throw err.message;
        }
      })
      .promise()
    const dateTime = new Date().getTime()
    const newFile: any = await new File()
    newFile.key = upload.key
    newFile.bucket = upload.Bucket
    newFile.location = upload.Location
    newFile.versionId = upload.VersionId
    newFile.folder = folderData.folderId
    newFile.fileExtension = folderData.fileExtension
    newFile.mediaType = folderData.mediaType
    newFile.createdAt = dateTime
    newFile.updatedAt = dateTime
    newFile.save()

    return fileDetails(newFile)
  } catch (err) {
    throw err
  }
}

const uploadToS3 = async (file: any, path: string, id: string, folderId: string, fileExtension: string, mediaType: string) => {
  try {
    const params: any = {
      Bucket: S3_BUCKET,
      Key: buildFilePath(file, path, id),
      ACL: "public-read",
      Body: file.files.data,
      ContentType: file.files.mimetype
    }
    const folderData = {
      folderId: folderId,
      fileExtension: fileExtension,
      mediaType: mediaType
    }
    return await upload(params, folderData)
  } catch (err) {
    throw err
  }
}

const deleteFileInS3 = async (file) => {
  const fileData = await File.findOne({ location: file })

  // check if not have file in db not delete at s3
  if (!fileData) {
    return
  }

  var params: any = {
    Bucket: S3_BUCKET,
    Key: fileData.key,
  }

  // delete file in s3
  const deleteFile: any = await s3
    .deleteObject(params, (err, data) => {
      if (err) {
        logger(err.message, 'error')
        throw err.message
      }
    })
    .promise()

  const { DeleteMarker } = deleteFile

  //if delete success and delete in collection
  if (DeleteMarker) {
    fileData.remove()
  }
}

const fileDetails = (file) => {
  const { key, location } = file

  return {
    key,
    location,
  }
}

const getDataJson = async (folderName: string) => {
  const params = {
    Bucket: S3_BUCKET,
    Delimiter: '',
    Prefix: folderName + '/'
  }
  try {
    return new Promise(async (resolve, reject) => {
      try {
        s3.listObjects(params, function (err, data) {
          if (err) reject(err)
          resolve(data.Contents)
        })

      } catch (err) {
        resolve(err)
      }
    })
  } catch (e) {
  }
}

const listAllContents = async (folderName: string) => {
  // repeatedly calling AWS list objects because it only returns 1000 objects
  let nextContinuationToken = null
  const params = {
    Bucket: S3_BUCKET,
    Delimiter: '',
    Prefix: folderName + '/',
    ContinuationToken: nextContinuationToken || undefined,
  }
  let list = []
  let shouldContinue = true

  while (shouldContinue) {
    let res = await s3
      .listObjectsV2(params)
      .promise()
    list = [...list, ...res.Contents]

    if (!res.IsTruncated) {
      shouldContinue = false
      nextContinuationToken = null
    } else {
      nextContinuationToken = res.NextContinuationToken
    }
  }
  return list
}

const uploadToNextCloud = async (file: any, path: string, id: string, folderId: string, fileExtension: string, mediaType: string) => {
  try {
    const pathFile = buildFilePath(file, path, id)
    const pathFolderNextCloud = `/${process.env.NEXTCLOUD_FOLDER}/${pathFile}`
    const isExist = await client.exists(pathFolderNextCloud)
    if (!isExist) {
      const resultFolder = await retrieveFolder(pathFolderNextCloud)
      await client.createFolderHierarchy(resultFolder)
      await client.put(pathFolderNextCloud, file.files.data);
    }
    const shareResult = await client.shares.add(
      pathFolderNextCloud,
      OcsShareType.publicLink
    )
    const location = `${process.env.NEXTCLOUD_SHARE_LINK}/${shareResult.token}/download`

    const dateTime = new Date().getTime()
    const newFile: any = new File()
    newFile.key = pathFolderNextCloud
    newFile.bucket = `nextCloud-${process.env.NEXTCLOUD_FOLDER}`
    newFile.location = location
    newFile.folder = folderId
    newFile.fileExtension = fileExtension
    newFile.mediaType = mediaType
    newFile.createdAt = dateTime
    newFile.updatedAt = dateTime
    newFile.save()

    return fileDetails(newFile)
  } catch (err) {
    throw err
  }
}
const uploadToStorageProvider = async (file: any, path: string, id: string, folderId?: string, fileExtension?: string, mediaType?: string) => {
  try {
    if (process.env.STORAGE_PROVIDER == STORAGE_PROVIDER[1]) {
      return await uploadToNextCloud(file, path, id, folderId, fileExtension, mediaType)
    } else {
      return await uploadToS3(file, path, id, folderId, fileExtension, mediaType)
    }

  } catch (err) {
    throw err
  }
}

export {
  uploadToS3,
  deleteFileInS3,
  getDataJson,
  listAllContents,
  uploadToStorageProvider
}
