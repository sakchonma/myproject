import Fs, { ReadStream } from 'fs'
import Https from 'https'
import NextcloudClient from "nextcloud-link";
import { createReadStream, readFileSync } from "fs";
import path, { join } from 'path';
import mongoose from "mongoose"
import axios from 'axios'
import { ATTR_IMG } from '../consts/tableFile'
import { OcsShareType } from '../consts/file'
import { retrieveFolder } from '../helpers/fileManagement'

async function downloadImageAsBuffer(url) {
  try {
    // download the raw image file
    const raw = await axios.get(url, {
      responseType: "arraybuffer",
    })

    // create a base64 encoded string
    let base64 = Buffer.from(raw.data);
    return base64
  } catch (e) {
    console.log("downloadImageAsBuffer", url)
    return false
  }
}
async function downloadFile(url, targetFile) {
  return await new Promise((resolve, reject) => {
    Https.get(url, response => {
      const code = response.statusCode ?? 0

      if (code >= 400) {
        return reject(new Error(response.statusMessage))
      }

      // handle redirects
      if (code > 300 && code < 400 && !!response.headers.location) {
        return resolve(
          downloadFile(response.headers.location, targetFile)
        )
      }

      // save the file to disk
      const fileWriter = Fs
        .createWriteStream(targetFile)
        .on('finish', () => {
          resolve({})
        })

      response.pipe(fileWriter)
    }).on('error', error => {
      reject(error)
    })
  })
}

export const uploadToNextCloud = async (modelName, attrName, domainName, folderNextCloud) => {

  try {
    let selectAttr = {}
    attrName.map((field: any) => { selectAttr[field] = 1 })

    if (!mongoose.models[modelName]) {
      throw `Model is not found.`
    }
    const dataResult = await mongoose.models[modelName].find({}).select(selectAttr).lean()
    console.log("Total record", dataResult.length)

    const client: NextcloudClient = new NextcloudClient({
      url: process.env.NEXTCLOUD_URL,
      username: process.env.NEXTCLOUD_USERNAME,
      password: process.env.NEXTCLOUD_PASSWORD
    });
    for (let i = 0; i < dataResult.length; i++) {
      console.log("Current ", i)
      for (let j = 0; j < attrName.length; j++) {
        const url: string = dataResult[i][attrName[j]]
        if (!url || !url.includes(domainName)) {
          continue
        }
        const splitUrl = url.split("/")
        const pathFile = `${splitUrl.slice(3, splitUrl.length).join("/")}`
        const pathFolderNextCloud = `/${folderNextCloud}/${pathFile}`

        const isExist = await client.exists(pathFolderNextCloud)
        if (!isExist) {
          const resultFolder = await retrieveFolder(pathFolderNextCloud)
          await client.createFolderHierarchy(resultFolder)
          const bufferImage = await downloadImageAsBuffer(url)
          if (!bufferImage) {
            continue
          }
          //Buffer
          await client.put(pathFolderNextCloud, bufferImage);
          //file

          // let name = "sample"
          // if (splitUrl.length > 0) {
          //   name = splitUrl[splitUrl.length - 1]
          // }

          // const result = await downloadFile(url, name)
          // const uploadResult = await client.put(pathFolderNextCloud, readFileSync(`./${name}`));
        }
        const shareResult = await client.shares.add(
          pathFolderNextCloud,
          OcsShareType.publicLink
        )
        dataResult[i][attrName[j]] = `${process.env.NEXTCLOUD_SHARE_LINK}/${shareResult.token}/download`
      }

      const { _id, ...restAttr } = dataResult[i]
      await mongoose.models[modelName].findOneAndUpdate({ _id: _id }, { ...restAttr })
    }
    return true
  } catch (error) {
    console.log("uploadToNextCloud")
    console.log(error)
    throw error
  }
}

export const uploadToNextCloudByTable = async () => {

  try {
    if (!process.env.NEXTCLOUD_FOLDER || !process.env.NEXTCLOUD_DOMAINNAME_S3 || !process.env.NEXTCLOUD_SHARE_LINK) {
      throw `Please specify NEXTCLOUD_FOLDER and NEXTCLOUD_DOMAINNAME_S3.`
    }
    console.log(mongoose.models)
    for (let i = 0; i < ATTR_IMG.length; i++) {
      console.log("-------------------------------")
      console.log("Table name: ", ATTR_IMG[i].modelName)
      await uploadToNextCloud(ATTR_IMG[i].modelName,
        ATTR_IMG[i].attrName,
        process.env.NEXTCLOUD_DOMAINNAME_S3,
        process.env.NEXTCLOUD_FOLDER)
      if (!mongoose.models[ATTR_IMG[i].modelName]) {
        console.log(`${ATTR_IMG[i].modelName} Model is not found.`)
      }
      console.log("-------------------------------")
    }
  }
  catch (error) {
    console.log(error)
  }
}