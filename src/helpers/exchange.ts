
import {
  redisClient,
  promisify
} from "./redisClient"
import projectModel from "../models/project"
import projectPriceExchangeDetailModel from "../models/projectPriceExchangeDetail"
import * as exchangeApi from "./exchangeApi"
import * as exchangeDexApi from "./exchangeDexApi"
import {
  IArrayExchange,
  IGetPriceProject,
  IExchange,
} from "../types/exchange"
import {
  loggerErrorService,
  loggerInfoServiceNoDiscord
} from '../middlewares/log'
import {
  STABLECOIN
} from '../consts/project'
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const BTC: IArrayExchange = {
  exchange: [{
    symbol: 'BTC',
    tradingPair: 'USDT',
    name: 'kucoin',
  }, {
    symbol: 'BTC',
    tradingPair: 'USDT',
    name: 'binance',
  }]
}

const setVolValue = async (data: IArrayExchange) => {
  if (!data) {
    return []
  }
  let dataExchange = {
    buy: 0,
    sell: 0,
    changeRate: 0,
    changePrice: 0,
    high: 0,
    low: 0,
    vol: 0,
    volValue: 0,
    last: 0,
  }
  let countExchangeSuccess = 0
  let countExchangeBuy = 0
  let countExchangeSell = 0
  let countExchangeRate = 0
  let countExchangePrice = 0
  let countExchangeHigh = 0
  let countExchangeLow = 0
  let countExchangeVol = 0
  let countExchangeVolValue = 0
  let countExchangeLast = 0
  if (data.exchange.length) {
    for (let index = 0; index < data.exchange.length; index++) {
      const uppercaseTradingPair = data.exchange[index].tradingPair.toUpperCase()
      //Only Stablecoin
      if (!STABLECOIN.includes(uppercaseTradingPair)) {
        continue
      }

      const symbol: any = await switchExchangeUrlTest(data.exchange[index])
      const response: any = symbol && symbol.symbol && symbol.symbol.buy !== undefined ? symbol.symbol : false
      if (response) {
        countExchangeBuy = response.buy != "" && response.buy != "0" ? countExchangeBuy + 1 : countExchangeBuy
        countExchangeSell = response.sell != "" && response.sell != "0" ? countExchangeSell + 1 : countExchangeSell
        countExchangeRate = response.changeRate != "" && response.changeRate != "0" ? countExchangeRate + 1 : countExchangeRate
        countExchangePrice = response.changePrice != "" && response.changePrice != "0" ? countExchangePrice + 1 : countExchangePrice
        countExchangeHigh = response.high != "" && response.high != "0" ? countExchangeHigh + 1 : countExchangeHigh
        countExchangeLow = response.low != "" && response.low != "0" ? countExchangeLow + 1 : countExchangeLow
        countExchangeVol = response.vol != "" && response.vol != "0" ? countExchangeVol + 1 : countExchangeVol
        countExchangeVolValue = response.volValue != "" && response.volValue != "0" ? countExchangeVolValue + 1 : countExchangeVolValue
        countExchangeLast = response.last != "" && response.last != "0" ? countExchangeLast + 1 : countExchangeLast

        dataExchange.buy = +response.buy + dataExchange.buy
        dataExchange.sell = +response.sell + dataExchange.sell
        dataExchange.changeRate = +response.changeRate + dataExchange.changeRate
        dataExchange.changePrice = +response.changePrice + dataExchange.changePrice
        dataExchange.high = +response.high + dataExchange.high
        dataExchange.low = +response.low + dataExchange.low
        dataExchange.vol = +response.vol + dataExchange.vol
        dataExchange.volValue = +response.volValue + dataExchange.volValue
        dataExchange.last = +response.last + dataExchange.last
        countExchangeSuccess++
      } else {
        loggerErrorService('error cannot get exchange: ' + data.exchange[index].name + " symbol:" + data.exchange[index].symbol + data.exchange[index].tradingPair, 'EXCHANGE')
      }
    }
    if (countExchangeSuccess) {
      dataExchange.buy = +dataExchange.buy ? (+dataExchange.buy / countExchangeBuy) : 0
      dataExchange.sell = +dataExchange.sell ? (+dataExchange.sell / countExchangeSell) : 0
      dataExchange.changeRate = +dataExchange.changeRate ? +(dataExchange.changeRate / countExchangeRate) : 0
      dataExchange.changePrice = +dataExchange.changePrice ? (+dataExchange.changePrice / countExchangePrice) : 0
      dataExchange.high = +dataExchange.high ? (+dataExchange.high / countExchangeHigh) : 0
      dataExchange.low = +dataExchange.low ? (+dataExchange.low / countExchangeLow) : 0
      dataExchange.vol = +dataExchange.vol ? +dataExchange.vol : 0
      dataExchange.volValue = +dataExchange.volValue ? +dataExchange.volValue : 0
      dataExchange.last = +dataExchange.last ? (+dataExchange.last / countExchangeLast) : 0
    }
  }
  return dataExchange
}

const getPriceFromRadisBTC = async () => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync('BTC')
    if (redisPrice === null) {
      const response: any = await setVolValue(BTC)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync('BTC', 120, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + 'BTC' + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange sysbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}

const getPriceFromRadis = async (data: IGetPriceProject) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(data.name)
    if (redisPrice === null) {
      const projectData = await projectModel.findOne({
        _id: data.projectId
      })
      const response = await setVolValue({ exchange: projectData.exchange })
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(data.name, 120, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + data.name + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange sysbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}

const switchExchangeUrlTest = async (data: IExchange) => {
  try {
    switch (data.name) {
      case "kucoin":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIKucoin(data.symbol, data.tradingPair)
        }
      case "binance":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBinance(data.symbol, data.tradingPair)
        }
      case "coinbase":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPICoinbase(data.symbol, data.tradingPair)
        }
      case "ftx":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIFTX(data.symbol, data.tradingPair)
        }
      case "kraken":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIKraken(data.symbol, data.tradingPair)
        }
      case "gateio":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIGateio(data.symbol, data.tradingPair)
        }
      case "cryptocom":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPICryptoCom(data.symbol, data.tradingPair)
        }
      case "dydx":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIdYdX(data.symbol, data.tradingPair)
        }
      case "okex":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIOKEX(data.symbol, data.tradingPair)
        }
      case "huobiglobal":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIHuobiGlobal(data.symbol, data.tradingPair)
        }
      case "bitfinex":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBitfinex(data.symbol, data.tradingPair)
        }
      case "mexc":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIMEXC(data.symbol, data.tradingPair)
        }
      case "bitmart":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBitMart(data.symbol, data.tradingPair)
        }
      case "bybit":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIByBit(data.symbol, data.tradingPair)
        }
      case "gemini":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIGemini(data.symbol, data.tradingPair)
        }
      case "digifinex":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIDigifinex(data.symbol, data.tradingPair)
        }
      case "bibox":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBibox(data.symbol, data.tradingPair)
        }
      case "lbank":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPILBank(data.symbol, data.tradingPair)
        }
      case "coinflex":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPICoinflex(data.symbol, data.tradingPair)
        }
      case "okcoin":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIOkCoin(data.symbol, data.tradingPair)
        }
      case "bigone":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBigOne(data.symbol, data.tradingPair)
        }
      case "fmfwio":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIFmfwio(data.symbol, data.tradingPair)
        }
      case "bkex":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBkex(data.symbol, data.tradingPair)
        }
      case "hitbtc":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIHitBtc(data.symbol, data.tradingPair)
        }
      case "bitfinex":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBitfinex(data.symbol, data.tradingPair)
        }
      case "bittrex":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBittrex(data.symbol, data.tradingPair)
        }
      case "btse":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIBtse(data.symbol, data.tradingPair)
        }
      case "pancakeswap":
        return {
          exchange: true,
          symbol: await exchangeDexApi.getCurrentPriceAPIPancakeSwap(data.symbol, data.tradingPair)
        }
      case "quickswap":
        return {
          exchange: true,
          symbol: await exchangeDexApi.getCurrentPriceAPIQuickSwap(data.symbol, data.tradingPair)
        }
      case "hoo":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPIHoo(data.symbol, data.tradingPair)
        }
      case "cointiger":
        return {
          exchange: true,
          symbol: await exchangeApi.getCurrentPriceAPICoinTiger(data.symbol, data.tradingPair)
        }
      default:
        return {
          exchange: false,
          symbol: false
        }
    }
  } catch (error) {
    return {
      exchange: false,
      symbol: false
    }
  }
}

const getPriceFromRadisByNameExchange = async (data: IExchange) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisPrice = await getAsync(data.name + "_" + data.symbol + "_" + data.tradingPair)
    if (redisPrice === null) {
      const response = await switchExchangeUrlTest(data)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(data.name + "_" + data.symbol + "_" + data.tradingPair, 120, JSON.stringify(response))
        loggerInfoServiceNoDiscord(
          'SET ' + data.name + "_" + data.symbol + "_" + data.tradingPair + ' success',
          'RADIS'
        )
        return response;
      } else {
        throw `Get data exchange sysbol error`
      }
    }
    return JSON.parse(redisPrice)
  } catch (error) {
    loggerErrorService(error, 'RADIS')
    throw error
  }
}

const fetchProjectPrice = async () => {
  try {
    const allProjectId = await projectModel.find({ active: true, }).distinct('_id')
    const agendaEnv = process.env.AGENDA || null
    if (agendaEnv == "1") {
      for (let index = 0; index < allProjectId.length; index++) {
        const projectData = await projectModel.findOne({
          _id: allProjectId[index]
        })
        const response: any = await setVolValue({ exchange: projectData.exchange })
        const dataBTC: any = await setVolValue(BTC)
        if (response) {
          // save price to project
          await projectModel.findOneAndUpdate({
            _id: allProjectId[index]
          }, {
            change24: (response.changePrice).toFixed(10),
            change24Percent: (response.changeRate).toFixed(10),
            marketCap: (response.last * projectData.supply).toFixed(10),
            price: (response.last).toFixed(10),
            priceBTC: (response.last / dataBTC.last).toFixed(10),
            volValue: (response.volValue).toFixed(10),
            updatedAt: new Date().getTime(),
          })
          // End of save price to project

          // save price to projectPriceExchangeDetailModel
          if (projectData.exchange.length) {
            for (let j = 0; j < projectData.exchange.length; j++) {
              const responsePriceExchange = await switchExchangeUrlTest(projectData.exchange[j])
              if (responsePriceExchange) {
                const specificName = projectData.exchange[j].name + '_' + projectData.exchange[j].symbol + '_' + projectData.exchange[j].tradingPair
                const projectPriceData = await projectPriceExchangeDetailModel.findOne({
                  specificName: specificName
                })
                if (projectPriceData) {
                  await projectPriceExchangeDetailModel.findOneAndUpdate({
                    specificName: specificName
                  }, {
                    specificName: specificName,
                    symbol: responsePriceExchange.symbol.symbol,
                    buy: responsePriceExchange.symbol.buy,
                    sell: responsePriceExchange.symbol.sell,
                    changeRate: responsePriceExchange.symbol.changeRate,
                    changePrice: responsePriceExchange.symbol.changePrice,
                    high: responsePriceExchange.symbol.high,
                    low: responsePriceExchange.symbol.low,
                    vol: responsePriceExchange.symbol.vol,
                    volValue: responsePriceExchange.symbol.volValue,
                    last: responsePriceExchange.symbol.last,
                    exchangeImg: responsePriceExchange.symbol.exchangeImg,
                    updatedAt: new Date().getTime()
                  })
                } else {
                  const dataResult: any = new projectPriceExchangeDetailModel({
                    specificName: specificName,
                    symbol: responsePriceExchange.symbol.symbol,
                    buy: responsePriceExchange.symbol.buy,
                    sell: responsePriceExchange.symbol.sell,
                    changeRate: responsePriceExchange.symbol.changeRate,
                    changePrice: responsePriceExchange.symbol.changePrice,
                    high: responsePriceExchange.symbol.high,
                    low: responsePriceExchange.symbol.low,
                    vol: responsePriceExchange.symbol.vol,
                    volValue: responsePriceExchange.symbol.volValue,
                    last: responsePriceExchange.symbol.last,
                    exchangeImg: responsePriceExchange.symbol.exchangeImg,
                    createdAt: new Date().getTime(),
                    updatedAt: new Date().getTime()
                  })
                  await dataResult.save()
                }
              }
            }
          }
          // End of save price to projectPriceExchangeDetailModel
        } else {
          throw `saving data exchange error`
        }
      }
      return { message: "Save Price Success" };
    }
    // return true
  }
  catch (error: any) {
    loggerErrorService(
      "Error:" + (error.message ? error.message : error), 'Save Project Price'
    )
    return false
  }
}

const fetchProjectPriceById = async (projectId: string) => {
  try {
    const projectData = await projectModel.findOne({
      _id: projectId
    })
    if (!projectData) {
      return false
    }
    const response: any = await setVolValue({ exchange: projectData.exchange })
    const dataBTC: any = await setVolValue(BTC)
    if (response) {
      // save price to project
      await projectModel.findOneAndUpdate({
        _id: projectId
      }, {
        change24: (response.changePrice).toFixed(10),
        change24Percent: (response.changeRate).toFixed(10),
        marketCap: (response.last * projectData.supply).toFixed(10),
        price: (response.last).toFixed(10),
        priceBTC: (response.last / dataBTC.last).toFixed(10),
        volValue: (response.volValue).toFixed(10),
        updatedAt: new Date().getTime(),
      })
      // End of save price to project

      // save price to projectPriceExchangeDetailModel
      if (projectData.exchange.length) {
        for (let j = 0; j < projectData.exchange.length; j++) {
          const responsePriceExchange = await switchExchangeUrlTest(projectData.exchange[j])
          if (responsePriceExchange) {
            const specificName = projectData.exchange[j].name + '_' + projectData.exchange[j].symbol + '_' + projectData.exchange[j].tradingPair
            const projectPriceData = await projectPriceExchangeDetailModel.findOne({
              specificName: specificName
            })
            if (projectPriceData) {
              await projectPriceExchangeDetailModel.findOneAndUpdate({
                specificName: specificName
              }, {
                specificName: specificName,
                symbol: responsePriceExchange.symbol.symbol,
                buy: responsePriceExchange.symbol.buy,
                sell: responsePriceExchange.symbol.sell,
                changeRate: responsePriceExchange.symbol.changeRate,
                changePrice: responsePriceExchange.symbol.changePrice,
                high: responsePriceExchange.symbol.high,
                low: responsePriceExchange.symbol.low,
                vol: responsePriceExchange.symbol.vol,
                volValue: responsePriceExchange.symbol.volValue,
                last: responsePriceExchange.symbol.last,
                exchangeImg: responsePriceExchange.symbol.exchangeImg,
                updatedAt: new Date().getTime()
              })
            } else {
              const dataResult: any = new projectPriceExchangeDetailModel({
                specificName: specificName,
                symbol: responsePriceExchange.symbol.symbol,
                buy: responsePriceExchange.symbol.buy,
                sell: responsePriceExchange.symbol.sell,
                changeRate: responsePriceExchange.symbol.changeRate,
                changePrice: responsePriceExchange.symbol.changePrice,
                high: responsePriceExchange.symbol.high,
                low: responsePriceExchange.symbol.low,
                vol: responsePriceExchange.symbol.vol,
                volValue: responsePriceExchange.symbol.volValue,
                last: responsePriceExchange.symbol.last,
                exchangeImg: responsePriceExchange.symbol.exchangeImg,
                createdAt: new Date().getTime(),
                updatedAt: new Date().getTime()
              })
              await dataResult.save()
            }
          }
        }
      }
      // End of save price to projectPriceExchangeDetailModel
    } else {
      return false
    }
    return true;
  }
  catch (error: any) {
    loggerErrorService(
      "Error:" + (error.message ? error.message : error), 'Save Project Price'
    )
    return false
  }
}

export {
  getPriceFromRadis,
  getPriceFromRadisBTC,
  switchExchangeUrlTest,
  getPriceFromRadisByNameExchange,
  fetchProjectPrice,
  fetchProjectPriceById
}