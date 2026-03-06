import {
  redisClient,
  promisify
} from "./redisClient"
import projectModel from "../models/project"
import * as exchangeApi from "./exchangGraphApi"
import * as exchangeDexApi from "./exchangGraphDexApi"
import {
  IArrayExchangeGraph,
  IExchangeGraph,
  IGetGraphProject,
} from "../types/exchange"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'

const setGraph = async (data: IArrayExchangeGraph) => {
  if (!data) {
    return []
  }
  let dataExchange = []
  let countGetSuccess = 0
  if (data.exchange.length) {
    let dataResponse = []
    for (let index = 0; index < data.exchange.length; index++) {
      const response: any = await switchExchangeUrl({
        symbol: data.exchange[index].symbol,
        tradingPair: data.exchange[index].tradingPair,
        name: data.exchange[index].name,
        startAt: data.startAt,
        endAt: data.endAt,
      })

      if (response.length) {
        dataResponse.push({
          nameExchange: data.exchange[index].name,
          responseData: response
        })
        countGetSuccess++
      } else {
        loggerErrorService(
          'error cannot get exchangeGraph: ' +
          data.exchange[index].name +
          " symbol:" + data.exchange[index].symbol + data.exchange[index].tradingPair,
          'EXCHANGE'
        )
      }
    }
    if (countGetSuccess) {

      for (let index1 = 0; index1 < dataResponse[0].responseData.length; index1++) {
        let dayKline = {
          starttime: dataResponse[0].responseData[index1].starttime,
          priceOpening: 0,
          priceClosing: 0,
          priceHighest: 0,
          priceLowest: 0,
          transactionVolume: 0,
          transactionAmount: 0,
          type: "",
        }
        let countPriceOpening = 0
        let countPriceClosing = 0
        let countPriceHighest = 0
        let countPriceLowest = 0
        let countPriceVolume = 0
        let countPriceAmount = 0
        for (let index2 = 0; index2 < dataResponse.length; index2++) {
          const kline = dataResponse[index2].responseData[index1];
          if (kline) {
            countPriceOpening = kline.priceOpening != "" ? countPriceOpening + 1 : countPriceOpening
            countPriceClosing = kline.priceClosing != "" ? countPriceClosing + 1 : countPriceClosing
            countPriceHighest = kline.priceHighest != "" ? countPriceHighest + 1 : countPriceHighest
            countPriceLowest = kline.priceLowest != "" ? countPriceLowest + 1 : countPriceLowest
            countPriceVolume = kline.transactionVolume != "" ? countPriceVolume + 1 : countPriceVolume
            countPriceAmount = kline.transactionAmount != "" ? countPriceAmount + 1 : countPriceAmount

            dayKline.priceOpening += +kline.priceOpening
            dayKline.priceClosing += +kline.priceClosing
            dayKline.priceHighest += +kline.priceHighest
            dayKline.priceLowest += +kline.priceLowest
            dayKline.transactionVolume += +kline.transactionVolume
            dayKline.transactionAmount += +kline.transactionAmount
          }

        }
        dayKline.priceOpening = (+dayKline.priceOpening / countPriceOpening)
        dayKline.priceClosing = (+dayKline.priceClosing / countPriceClosing)
        dayKline.priceHighest = (+dayKline.priceHighest / countPriceHighest)
        dayKline.priceLowest = (+dayKline.priceLowest / countPriceLowest)
        dayKline.transactionVolume = (+dayKline.transactionVolume / countPriceVolume)
        dayKline.transactionAmount = (+dayKline.transactionAmount / countPriceAmount)
        dayKline.type = dayKline.priceClosing > dayKline.priceOpening ? "green" : "red"
        dataExchange.push(dayKline)
      }

    }

  }
  return dataExchange
}

const getPriceFromRadisGraph = async (data: IGetGraphProject) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisGraph = await getAsync(data.name + "_Graph")
    if (redisGraph === null) {
      const projectData = await projectModel.findOne({
        _id: data.projectId
      })
      const response = await setGraph({
        exchange: projectData.exchange,
        startAt: data.startAt,
        endAt: data.endAt,
      })
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(data.name + "_Graph", 120, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + data.name + "_Graph" + ' success',
          'RADIS'
        )
        return response
      } else {
        throw `Get data exchange sysbol error`
      }
    }
    return JSON.parse(redisGraph)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}

const switchExchangeUrl = async (data: IExchangeGraph) => {
  try {
    switch (data.name) {
      case "kucoin":
        return await exchangeApi.getCurrentPriceAPIKucoin(data)
      case "binance":
        return await exchangeApi.getCurrentPriceAPIBinance(data)
      case "kraken":
        return await exchangeApi.getCurrentPriceAPIKraken(data)
      case "dydx":
        return await exchangeApi.getCurrentPriceAPIDydx(data)
      case "coinbase":
        return await exchangeApi.getCurrentPriceAPICoinbase(data)
      case "ftx":
        return await exchangeApi.getCurrentPriceAPIFTX(data)
      case "gateio":
        return await exchangeApi.getCurrentPriceAPIGateio(data)
      case "cryptocom":
        return await exchangeApi.getCurrentPriceAPICryptoCom(data)
      case "okex":
        return await exchangeApi.getCurrentPriceAPIOKEX(data)
      case "huobiglobal":
        return await exchangeApi.getCurrentPriceAPIHuobiGlobal(data)
      case "bitfinex":
        return await exchangeApi.getCurrentPriceAPIBitfinex(data)
      case "mexc":
        return await exchangeApi.getCurrentPriceAPIMEXC(data)
      case "bitmart":
        return await exchangeApi.getCurrentPriceAPIBitMart(data)
      case "bybit":
        return await exchangeApi.getCurrentPriceAPIByBit(data)
      case "gemini":
        return await exchangeApi.getCurrentPriceAPIGemini(data)
      case "digifinex":
        return await exchangeApi.getCurrentPriceAPIDigifinex(data)
      case "bittrex":
        return await exchangeApi.getCurrentPriceAPIBittrex(data)
      case "btse":
        return await exchangeApi.getCurrentPriceAPIBtse(data)
      case "bibox":
        return await exchangeApi.getCurrentPriceAPIBibox(data)
      case "lbank":
        return await exchangeApi.getCurrentPriceAPILBank(data)
      case "coinflex":
        return await exchangeApi.getCurrentPriceAPICoinflex(data)
      case "okcoin":
        return await exchangeApi.getCurrentPriceAPIOkCoin(data)
      case "bigone":
        return await exchangeApi.getCurrentPriceAPIBigOne(data)
      case "fmfwio":
        return await exchangeApi.getCurrentPriceAPIFmfwio(data)
      case "bkex":
        return await exchangeApi.getCurrentPriceAPIBkex(data)
      case "hitbtc":
        return await exchangeApi.getCurrentPriceAPIHitBtc(data)
      case "pancakeswap":
        return await exchangeDexApi.getCurrentPriceAPIPancakeSwap(data)
      case "quickswap":
        return await exchangeDexApi.getCurrentPriceAPIQuickSwap(data)
      case "hoo":
        return await exchangeApi.getCurrentPriceAPIHoo(data)
      case "cointiger":
        return await exchangeApi.getCurrentPriceAPICoinTiger(data)
      default:
        return false
    }
  } catch (error) {
    return false
  }
}

export {
  getPriceFromRadisGraph,
  switchExchangeUrl,
}