import {
  setFilesListUpdateAdminResponsePagination
} from "../../utils/files"
import {
  IGetFileList,
  IGetFilePaginateList,
  IGetFolderList,
  IGetMediaList
} from "../../types/file"
import File from "../../models/file"
import FolderModel from "../../models/uploadFolder"
import {
  TYPE_MEDIA
} from "../../consts/file"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const getFileList = async (data: IGetFileList) => {
  const {
    folder,
    page,
    limit,
    sort,
  } = data
  try {
    if (!folder) {
      throw `need to Folder file`
    }

    let query: IGetFilePaginateList = {}
    const sortData = JSON.parse('{"' + sort + '":-1}')
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    if (folder) {
      query.key = { '$regex': folder, '$options': 'i' }
    }

    const count: number = await File.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await File
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sortData)
      .lean()

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setFilesListUpdateAdminResponsePagination(result) : []
    }
  } catch (err) {
    throw err
  }
}

const getFolderList = async (data: IGetFolderList) => {
  const {
    page,
    limit,
  } = data
  try {
    // Calculate the number of documents to skip based on the current page and limit.
    const skip = page <= 1 ? 0 : ((page - 1) * limit);

    // Query the database to count the total number of documents in the collection.
    const count: number = await FolderModel.countDocuments();

    // Check if the requested page exceeds the total document count.
    if (count < skip) {
      // If so, return an empty result object with the current page set to 1.
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      };
    }

    // Define collation options for case-insensitive sorting.
    const collationOptions = {
      locale: 'en',
      strength: 2, // 2 means case-insensitive
    };

    // Execute the main database query to retrieve paginated and sorted results.
    const result = await FolderModel
      .find()
      .select({ _id: 1, name: 1 })
      .collation(collationOptions)
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 })
      .lean();

    // Construct and return a response object with the query results.
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    };

  } catch (err) {
    throw err
  }
}

const getMediaList = async (data: IGetMediaList) => {
  try {

    // Validate mediaType
    if (!TYPE_MEDIA.includes(data.mediaType)) {
      throw `Invalid mediaType`
    }

    // Set default values for page and limit
    const page = data.page
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Find the folder
    const foundFolderData = await FolderModel.findOne({
      name: data.folder
    }).select({ _id: 1 }).lean()
    if (!foundFolderData) {
      throw `Folder not found`
    }

    // Build the query
    let query: any = {}
    query.folder = ObjectId(foundFolderData._id)

    if (data.mediaType !== TYPE_MEDIA[3]) {
      query.mediaType = data.mediaType
    }

    // Count the documents
    const count: number = await File.countDocuments(query)

    // Aggregate and paginate the results
    const result = await File.aggregate([
      {
        $match: query
      },
      {
        $project: {
          _id: 0,
          urlLink: "$location",
          mediaType: "$mediaType",
          createdAt: { $toLong: "$createdAt" },
        }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      }])

    // Return the result
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    };

  } catch (err) {
    throw err
  }
}

export {
  getFileList,
  getFolderList,
  getMediaList
}