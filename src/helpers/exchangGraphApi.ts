import axios from "axios"
import {
  IExchangeGraph,
} from "../types/exchange"

export const getCurrentPriceAPIKucoin = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.kucoin.com/api/v1/market/candles?type=1day&symbol=${data.symbol}-${data.tradingPair}&startAt=${data.startAt}&endAt=${data.endAt}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index][0]) * 1000,
          priceOpening: price[index][1],
          priceClosing: price[index][2],
          priceHighest: price[index][3],
          priceLowest: price[index][4],
          transactionVolume: price[index][5],
          transactionAmount: price[index][6],
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIBinance = async (data: IExchangeGraph) => {
  const url: string =
    `https://api1.binance.com/api/v3/klines?interval=1d&symbol=${data.symbol}${data.tradingPair}&startTime=${+data.startAt * 1000}&endTime=${+data.endAt * 1000}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index][0]),
          priceOpening: price[index][1],
          priceClosing: price[index][4],
          priceHighest: price[index][2],
          priceLowest: price[index][3],
          transactionVolume: price[index][9],
          transactionAmount: price[index][10],
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIKraken = async (data: IExchangeGraph) => {
  let prev30Days: any = new Date();
  prev30Days.setMonth(prev30Days.getMonth() - 1)
  const secondsTimeStamp = Math.floor(prev30Days / 1000)
  const pair = `${data.symbol}${data.tradingPair}`
  const url: string = `https://api.kraken.com/0/public/OHLC?pair=${pair}&interval=1440&since=${secondsTimeStamp}`
  return await axios
    .get(url)
    .then((response: any) => {
      const result = response.data.result
      const price: any = result[Object.keys(result)[0]]
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        const amount = parseFloat(price[index][6]) * parseFloat(price[index][4])
        dataGraph.push({
          starttime: +(price[index][0]) * 1000,
          priceOpening: price[index][1],
          priceClosing: price[index][4],
          priceHighest: price[index][2],
          priceLowest: price[index][3],
          transactionVolume: price[index][6],
          transactionAmount: amount.toString()
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIHuobiGlobal = async (data: IExchangeGraph) => {
  const pair = (`${data.symbol}${data.tradingPair}`).toLowerCase()
  const url: string = `https://api.huobi.pro/market/history/kline?period=1day&size=30&symbol=${pair}`
  return await axios
    .get(url)
    .then((response: any) => {
      const price = response.data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: price[index].id * 1000,
          priceOpening: price[index].open.toString(),
          priceClosing: price[index].close.toString(),
          priceHighest: price[index].high.toString(),
          priceLowest: price[index].low.toString(),
          transactionVolume: price[index].amount.toString(),
          transactionAmount: price[index].vol.toString()
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIBitfinex = async (data: IExchangeGraph) => {
  const pair = (`${data.symbol}${data.tradingPair}`).toUpperCase()
  const url: string = `https://api-pub.bitfinex.com/v2/candles/trade:1D:t${pair}/hist?start=${+data.startAt * 1000}&end=${+data.endAt * 1000}`
  return await axios
    .get(url)
    .then((response: any) => {
      const price = response.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: price[index][0],
          priceOpening: price[index][1].toString(),
          priceClosing: price[index][2].toString(),
          priceHighest: price[index][3].toString(),
          priceLowest: price[index][4].toString(),
          transactionVolume: price[index][5].toString(),
          transactionAmount: (price[index][2] * price[index][5]).toString()
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIDydx = async (data: IExchangeGraph) => {
  const dateIso = new Date(+data.startAt).toISOString()
  const url: string =
    `https://api.dydx.exchange/v3/candles/${data.symbol}-${data.tradingPair}?resolution=1DAY&fromISO=${dateIso}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.candles
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: new Date(price[index].startedAt).getTime(),
          priceOpening: price[index].open,
          priceClosing: price[index].close,
          priceHighest: price[index].high,
          priceLowest: price[index].low,
          transactionVolume: price[index].baseTokenVolume,
          transactionAmount: price[index].usdVolume,
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPICoinbase = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.exchange.coinbase.com/products/${data.symbol}-${data.tradingPair}/candles?granularity=1d&start=${+data.startAt}&end=${+data.endAt}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index][0]),
          priceOpening: price[index][3],
          priceClosing: price[index][4],
          priceHighest: price[index][2],
          priceLowest: price[index][1],
          transactionVolume: price[index][5],
          transactionAmount: (price[index][5] * price[index][4]).toString(),
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIFTX = async (data: IExchangeGraph) => {
  const url: string =
    `https://ftx.com/api/markets/${data.symbol}/${data.tradingPair}/candles?resolution=86400&start_time=${+data.startAt}&end_time=${+data.endAt}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.result
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index].time),
          priceOpening: price[index].open,
          priceClosing: price[index].close,
          priceHighest: price[index].high,
          priceLowest: price[index].low,
          transactionVolume: price[index].volume,
          transactionAmount: (price[index].volume * price[index].close).toString(),
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIGateio = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${data.symbol}_${data.tradingPair}&from=${data.startAt}&to=${data.endAt}&interval=1d`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index][0]) * 1000,
          priceOpening: price[index][5],
          priceClosing: price[index][2],
          priceHighest: price[index][3],
          priceLowest: price[index][4],
          transactionVolume: price[index][1],
          transactionAmount: price[index][6],
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPICryptoCom = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.crypto.com/v2/public/get-candlestick?instrument_name=${data.symbol}_${data.tradingPair}&timeframe=1D&depth=30`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.result.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index].t),
          priceOpening: price[index].o,
          priceClosing: price[index].c,
          priceHighest: price[index].h,
          priceLowest: price[index].l,
          transactionVolume: price[index].v,
          transactionAmount: price[index].v * price[index].c,
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIOKEX = async (data: IExchangeGraph) => {
  const url: string =
    `https://www.okx.com/api/v5/market/candles?instId=${data.symbol}-${data.tradingPair}&bar=1D&after=${+data.endAt * 1000}&before=${+data.startAt * 1000}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index][0]),
          priceOpening: price[index][1],
          priceClosing: price[index][4],
          priceHighest: price[index][2],
          priceLowest: price[index][3],
          transactionVolume: price[index][5],
          transactionAmount: price[index][6],
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIMEXC = async (data: IExchangeGraph) => {
  const url: string =
    `https://www.mexc.com/open/api/v2/market/kline?symbol=${data.symbol}_${data.tradingPair}&interval=1d&start_time=${+data.startAt}&limit=30`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index][0]),
          priceOpening: price[index][1],
          priceClosing: price[index][2],
          priceHighest: price[index][3],
          priceLowest: price[index][4],
          transactionVolume: price[index][5],
          transactionAmount: price[index][6],
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIGemini = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.gemini.com/v2/candles/${data.symbol}${data.tradingPair}/1day`
  const dataResult = await axios
    .get(url)
    .then((dataAxios: any) => {
      const price: any = dataAxios.data
      return price
    })
    .catch((err) => {
      return false
    })
  let dataGraph = []
  for (let index = 0; index < dataResult.length; index++) {
    if (dataResult[index][0] <= +data.endAt * 1000 && dataResult[index][0] >= +data.startAt * 1000) {
      dataGraph.push({
        starttime: +(dataResult[index][0]),
        priceOpening: dataResult[index][1],
        priceClosing: dataResult[index][4],
        priceHighest: dataResult[index][2],
        priceLowest: dataResult[index][3],
        transactionVolume: dataResult[index][5],
        transactionAmount: dataResult[index][5] * dataResult[index][4],
      })
    }
  }
  return dataGraph
}

export const getCurrentPriceAPIDigifinex = async (data: IExchangeGraph) => {
  const url: string =
    `https://openapi.digifinex.com/v3/kline?symbol=${data.symbol}_${data.tradingPair}&period=1D&start_time=${data.startAt}&end_time=${data.endAt}`
  const dataResult = await axios
    .get(url)
    .then((dataAxios: any) => {
      const price: any = dataAxios.data.data
      return price
    })
    .catch((err) => {
      return false
    })
  let dataGraph = []
  for (let index = 0; index < dataResult.length; index++) {
    dataGraph.push({
      starttime: +(dataResult[index][0]),
      priceOpening: (dataResult[index][5]).toString(),
      priceClosing: (dataResult[index][2]).toString(),
      priceHighest: (dataResult[index][3]).toString(),
      priceLowest: (dataResult[index][4]).toString(),
      transactionVolume: (dataResult[index][1]).toString(),
      transactionAmount: (dataResult[index][1] * dataResult[index][2]).toString(),
    })
  }
  return dataGraph
}

export const getCurrentPriceAPIBibox = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.bibox.com/v3/mdata/kline?pair=${data.symbol}_${data.tradingPair}&period=day&size=30`
  const dataResult = await axios
    .get(url)
    .then((dataAxios: any) => {
      const price: any = dataAxios.data.result
      return price
    })
    .catch((err) => {
      return false
    })
  let dataGraph = []
  for (let index = 0; index < dataResult.length; index++) {
    dataGraph.push({
      starttime: +(dataResult[index].time),
      priceOpening: dataResult[index].open,
      priceClosing: dataResult[index].close,
      priceHighest: dataResult[index].high,
      priceLowest: dataResult[index].low,
      transactionVolume: dataResult[index].vol,
      transactionAmount: (dataResult[index].vol * dataResult[index].close).toString(),
    })
  }
  return dataGraph
}

export const getCurrentPriceAPIBitMart = async (data: IExchangeGraph) => {
  const url: string =
    `https://api-cloud.bitmart.com/spot/v1/symbols/kline?symbol=${data.symbol}_${data.tradingPair}&step=1440&from=${+data.startAt}&to=${+data.endAt}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data.klines
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index].timestamp),
          priceOpening: price[index].open,
          priceClosing: price[index].close,
          priceHighest: price[index].high,
          priceLowest: price[index].low,
          transactionVolume: price[index].volume,
          transactionAmount: price[index].quote_volume,
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIByBit = async (data: IExchangeGraph) => {
  const url: string =
    `https://api-testnet.bybit.com/v2/public/kline/list?symbol=${data.symbol}${data.tradingPair}&interval=D&limit=30&from=${+data.startAt}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.result
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index].open_time),
          priceOpening: (price[index].open).toString(),
          priceClosing: (price[index].close).toString(),
          priceHighest: (price[index].high).toString(),
          priceLowest: (price[index].low).toString(),
          transactionVolume: (price[index].volume).toString(),
          transactionAmount: (price[index].volume * price[index].close).toString(),
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPILBank = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.lbank.info/v1/kline.do?symbol=${data.symbol.toLowerCase()}_${data.tradingPair.toLowerCase()}&type=day1&size=30&time=${+data.startAt}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index][0]),
          priceOpening: (price[index][1]).toString(),
          priceClosing: (price[index][4]).toString(),
          priceHighest: (price[index][2]).toString(),
          priceLowest: (price[index][3]).toString(),
          transactionVolume: (price[index][5]).toString(),
          transactionAmount: (price[index][5] * price[index][4]).toString(),
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPICoinflex = async (data: IExchangeGraph) => {
  const url: string =
    `https://v2api.coinflex.com/v2/candles/${data.symbol}-${data.tradingPair}?timeframe=86400s&limit=30&startTime=${+data.startAt * 1000}&endTime=${+data.endAt * 1000}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: +(price[index].timestamp),
          priceOpening: (price[index].open).toString(),
          priceClosing: (price[index].close).toString(),
          priceHighest: (price[index].high).toString(),
          priceLowest: (price[index].low).toString(),
          transactionVolume: (price[index].currencyVolume24h).toString(),
          transactionAmount: (price[index].volume24h).toString(),
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIOkCoin = async (data: IExchangeGraph) => {
  const start_time = new Date(+data.startAt * 1000).toISOString();
  const end_time = new Date(+data.endAt * 1000).toISOString();
  const url: string =
    `https://www.okcoin.com/api/spot/v3/instruments/${data.symbol}-${data.tradingPair}/candles?granularity=86400&start=${start_time}&end=${end_time}`
  return await axios
    .get(url)
    .then((data: any) => {
      const dataResult: any = data.data
      let dataGraph = []
      for (let index = 0; index < dataResult.length; index++) {
        let date = new Date(dataResult[index][0]).getTime();
        dataGraph.push({
          starttime: Math.floor(date / 1000),
          priceOpening: dataResult[index][1],
          priceClosing: dataResult[index][4],
          priceHighest: dataResult[index][2],
          priceLowest: dataResult[index][3],
          transactionVolume: dataResult[index][5],
          transactionAmount: (dataResult[index][5] * dataResult[index][4]).toString(),
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIBigOne = async (data: IExchangeGraph) => {
  const url: string =
    `https://big.one/api/v3/asset_pairs/${data.symbol}-${data.tradingPair}/candles?period=day1&limit=30`
  return await axios
    .get(url)
    .then((data: any) => {
      const dataResult: any = data.data.data
      let dataGraph = []
      for (let index = 0; index < dataResult.length; index++) {
        let date = new Date(dataResult[index].time).getTime();
        dataGraph.push({
          starttime: Math.floor(date / 1000),
          priceOpening: dataResult[index].open,
          priceClosing: dataResult[index].close,
          priceHighest: dataResult[index].high,
          priceLowest: dataResult[index].low,
          transactionVolume: dataResult[index].volume,
          transactionAmount: (dataResult[index].volume * dataResult[index].close).toString(),
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIFmfwio = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.fmfw.io/api/3/public/candles/${data.symbol}${data.tradingPair}?period=D1&limit=30`
  return await axios
    .get(url)
    .then((data: any) => {
      const dataResult: any = data.data
      let dataGraph = []
      for (let index = 0; index < dataResult.length; index++) {
        const date = new Date(dataResult[index].timestamp).getTime();
        dataGraph.push({
          starttime: Math.floor(date / 1000),
          priceOpening: dataResult[index].open,
          priceClosing: dataResult[index].close,
          priceHighest: dataResult[index].max,
          priceLowest: dataResult[index].min,
          transactionVolume: dataResult[index].volume,
          transactionAmount: dataResult[index].volume_quote,
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIBkex = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.bkex.com/v2/q/kline?period=1d&size=30&symbol=${data.symbol}_${data.tradingPair}&from=${+data.startAt * 1000}&to=${+data.endAt * 1000}`
  const dataResult = await axios
    .get(url)
    .then((dataAxios: any) => {
      const price: any = dataAxios.data.data
      return price
    })
    .catch((err) => {
      return false
    })
  let dataGraph = []
  for (let index = 0; index < dataResult.length; index++) {
    dataGraph.push({
      starttime: +(dataResult[index].ts),
      priceOpening: (dataResult[index].open).toString(),
      priceClosing: (dataResult[index].close).toString(),
      priceHighest: (dataResult[index].high).toString(),
      priceLowest: (dataResult[index].low).toString(),
      transactionVolume: (dataResult[index].volume).toString(),
      transactionAmount: (dataResult[index].quoteVolume).toString(),
    })
  }
  return dataGraph
}

export const getCurrentPriceAPIHitBtc = async (data: IExchangeGraph) => {
  const url: string =
    `https://api.hitbtc.com/api/3/public/candles/${data.symbol}${data.tradingPair}?period=D1&limit=30`
  return await axios
    .get(url)
    .then((data: any) => {
      const dataResult: any = data.data
      let dataGraph = []
      for (let index = 0; index < dataResult.length; index++) {
        const date = new Date(dataResult[index].timestamp).getTime();
        dataGraph.push({
          starttime: Math.floor(date / 1000),
          priceOpening: dataResult[index].open,
          priceClosing: dataResult[index].close,
          priceHighest: dataResult[index].max,
          priceLowest: dataResult[index].min,
          transactionVolume: dataResult[index].volume,
          transactionAmount: dataResult[index].volume_quote,
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}
export const getCurrentPriceAPIBittrex = async (data: IExchangeGraph) => {
  const pair = (`${data.symbol}-${data.tradingPair}`).toUpperCase()
  const url: string = `https://api.bittrex.com/v3/markets/${pair}/candles/TRADE/DAY_1/recent`
  return await axios
    .get(url)
    .then((response: any) => {
      const price = response.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: (new Date(price[index].startsAt)).getTime(),
          priceOpening: price[index].open.toString(),
          priceClosing: price[index].close.toString(),
          priceHighest: price[index].high.toString(),
          priceLowest: price[index].low.toString(),
          transactionVolume: price[index].volume.toString(),
          transactionAmount: price[index].quoteVolume.toString()
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}
export const getCurrentPriceAPIBtse = async (data: IExchangeGraph) => {
  const pair = (`${data.symbol}-${data.tradingPair}`).toUpperCase()
  const url: string = `https://api.btse.com/spot/api/v3.2/ohlcv?symbol=${pair}&resolution=1440&start=${+data.startAt}&end=${+data.endAt}`
  return await axios
    .get(url)
    .then((response: any) => {
      const price = response.data
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: (new Date(price[index][0])).getTime(),
          priceOpening: price[index][1].toString(),
          priceClosing: price[index][4].toString(),
          priceHighest: price[index][2].toString(),
          priceLowest: price[index][3].toString(),
          transactionVolume: price[index][5].toString(),
          transactionAmount: (price[index][5]*price[index][4]).toString()
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}
export const getCurrentPriceAPIHoo = async (data: IExchangeGraph) => {
  const pair = (`${data.symbol}-${data.tradingPair}`).toUpperCase()
  const spotUrl: string = `https://api.hoolgd.com/open/v1/kline/market?symbol=${pair}&type=1Day`
  let kLine = []
  const spotPrice = await axios
    .get(spotUrl)
    .then((response: any) => {
      const price = response.data.data
      return price
    })
    .catch((err) => {
      return false
    })
  if(spotPrice.length>0){
    kLine = spotPrice
  } else {
    const innovateUrl: string = `https://api.hoolgd.com/open/innovate/v1/kline/market?symbol=${pair}&type=1Day`
    const innovatePrice = await axios
      .get(innovateUrl)
      .then((response: any) => {
        const price = response.data.data
        return price
      })
      .catch((err) => {
        return false
      })
      kLine = innovatePrice
  }
  let dataGraph = []
  for (let index = 0; index < kLine.length; index++) {
    dataGraph.push({
      starttime: (new Date(kLine[index].time*1000)).getTime(),
      priceOpening: kLine[index].open.toString(),
      priceClosing: kLine[index].close.toString(),
      priceHighest: kLine[index].high.toString(),
      priceLowest: kLine[index].low.toString(),
      transactionVolume: kLine[index].volume.toString(),
      transactionAmount: kLine[index].amount.toString()
    })
  }
  return dataGraph
}
export const getCurrentPriceAPICoinTiger = async (data: IExchangeGraph) => {
  const pair = (`${data.symbol}${data.tradingPair}`).toLowerCase()
  const url: string = `https://api.cointiger.com/exchange/trading/api/market/history/kline?symbol=${pair}&period=1day&size=200`
  return await axios
    .get(url)
    .then((response: any) => {
      const price = response.data.data ? response.data.data.kline_data : []
      let dataGraph = []
      for (let index = 0; index < price.length; index++) {
        dataGraph.push({
          starttime: (new Date(price[index].id*1000)).getTime(),
          priceOpening: price[index].open.toString(),
          priceClosing: price[index].close.toString(),
          priceHighest: price[index].high.toString(),
          priceLowest: price[index].low.toString(),
          transactionVolume: price[index].vol.toString(),
          transactionAmount: price[index].amount.toString()
        })
      }
      return dataGraph
    })
    .catch((err) => {
      return false
    })
}

