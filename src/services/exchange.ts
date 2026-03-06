
import ProjectModel from "../models/project"
import ExchangeModel from "../models/exchange"
import {
  getPriceFromRadisGraph
} from "../helpers/exchangGraph"
import {
  IGetPriceProject,
  IExchangeCreate,
  IExchangeUpdate,
  IExchange,
  IExchangeGraph,
  IActive,
  IGetGraphProjectAPI
} from "../types/exchange"
import {
  getPriceFromRadis,
  getPriceFromRadisBTC,
  switchExchangeUrlTest,
  fetchProjectPrice
} from "../helpers/exchange"
import {
  switchExchangeUrl as switchExchangeUrlGraph,
} from "../helpers/exchangGraph"

const testGetProduct = async (data: IGetPriceProject) => {
  try {
    const dataResult = await getPriceFromRadis(data)
    return {
      data: dataResult
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const testSymbol = async (data: IExchange) => {
  try {

    const dataResult = await switchExchangeUrlTest(data)
    // const dataResultBTC = await getPriceFromRadisBTC()
    return {
      data: {
        exchange: dataResult.exchange,
        symbol: dataResult.symbol.buy !== undefined ? dataResult.symbol : false
      },
      // dataResultBTC: dataResultBTC
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getGraph = async (data: IExchangeGraph) => {
  try {
    const dataResult = await switchExchangeUrlGraph(data)
    // const dataResultBTC = await getPriceFromRadisBTC()
    return {
      data: dataResult,
      // dataResultBTC: dataResultBTC
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getGraphProduct = async (data: IGetGraphProjectAPI) => {
  try {
    const checkProject = await ProjectModel.findOne({
      _id: data.projectId
    })
    if (!checkProject) {
      throw `project not found`
    }
    const dataResult = await getPriceFromRadisGraph({
      projectId: checkProject._id,
      name: checkProject.name,
      startAt: data.startAt,
      endAt: data.endAt,
    })
    return {
      data: dataResult
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const addUrlExchange = async (data: IExchangeCreate) => {
  try {
    const checkExchange = await ExchangeModel.findOne({
      name: data.name.toLowerCase(),
    })
    if (checkExchange) {
      throw `name exchange is ready`
    }
    const dateTime = new Date().getTime()
    const dataResult: any = new ExchangeModel({
      name: data.name.toLowerCase(),
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await dataResult.save()
    return {
      data: {
        name: dataResult.name,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateUrlExchange = async (data: IExchangeUpdate) => {
  try {
    const dateTime = new Date().getTime()
    const dataResult: any = await ExchangeModel.findOneAndUpdate({
      _id: data.exchangeId
    }, {
      name: data.name.toLowerCase(),
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })
    return {
      data: {
        name: dataResult.name,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listSymbol = async (data: IActive) => {
  try {
    let query = data.active ? {
      active: data.active
    } : {}
    const dataResult = await ExchangeModel.find(query, {
      name: 1,
    })
    return {
      data: dataResult
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const testSavePrice = async () => {
  try {
    const result = fetchProjectPrice()
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  getGraphProduct,
  getGraph,
  testSymbol,
  addUrlExchange,
  updateUrlExchange,
  listSymbol,
  testSavePrice
}