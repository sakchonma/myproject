import FeatureModel from "../../models/feature"
import {
  IListFeature,
  ICreateFeature,
  IUpdateFeature
} from "../../types/feature"
import { prepareQuery } from "../../helpers/query"

const listFeature = async (data: IListFeature) => {
  try {

    const sort = data.sort ? JSON.parse('{"' + data.sort + '":1}') : { name: 1 }
    const page = data.page
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const count: number = await FeatureModel.countDocuments({})

    if (count < skip) {
      return {
        count: count,
        current: page,
        limit: limit,
        data: [],
      }
    }
    const getFeatureList = await FeatureModel.find({}).select({
      name: 1,
      createdAt: { $toLong: "$createdAt" }
    }).sort(sort)
      .collation({ locale: "en", numericOrdering: true })
      .skip(skip)
      .limit(limit)
      .lean()

    return {
      count: count,
      current: page,
      limit: limit,
      data: getFeatureList,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createFeature = async (data: ICreateFeature) => {
  try {
    // Check if a feature with the same name already exists
    const featureData = await FeatureModel.findOne({ name: { '$regex': new RegExp(`^${await prepareQuery(data.name)}$`), '$options': 'i' } }).lean()

    // If a duplicate feature is found, throw an error
    if (featureData) {
      throw `The feature is duplicate.`
    }

    // Get the current timestamp
    const dateTime = new Date().getTime()

    // Create a new feature
    const result = new FeatureModel({
      name: data.name,
      isOpenApi: data.isOpenApi,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    // Save the new feature to the database
    await result.save()

    // Return a success message
    return {
      data: {
        message: 'The feature was created successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateFeature = async (data: IUpdateFeature) => {
  try {
    // Check if the feature with the specified ID exists
    const featureData = await FeatureModel.findOne({ _id: data.featureId }).lean()

    // If the feature is not found, throw an error
    if (!featureData) {
      throw `The feature is not found.`
    }

    // Get the current timestamp
    const dateTime = new Date().getTime()

    // Update the feature with the new data
    await FeatureModel.findOneAndUpdate(
      {
        _id: data.featureId
      },
      {
        name: data.name,
        isOpenApi: data.isOpenApi,
        updatedAt: dateTime,
      })

    // Return a success message
    return {
      data: {
        message: 'The feature was updated successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listFeature,
  createFeature,
  updateFeature
}