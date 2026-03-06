
import axios from "axios"

export const getCurrentPriceAPIKucoin = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.kucoin.com/api/v1/market/stats?symbol=${symbol}-${tradingPair}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data
      const symbolPair = `${symbol}-${tradingPair}`
      const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/kucoin.png'
      return price.buy ? {
        symbol: symbolPair,
        buy: price.buy,
        sell: price.sell,
        changeRate: (price.changeRate * 100).toString(),
        changePrice: price.changePrice,
        high: price.high,
        low: price.low,
        vol: price.vol,
        volValue: price.volValue,
        last: price.last,
        exchangeImg: exchangeImg,
        time: new Date().getTime()
      } : {
        symbol: symbolPair,
        exchangeImg: exchangeImg,
      }
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPIBinance = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api1.binance.com/api/v3/ticker/24hr?symbol=${symbol}${tradingPair}`
  return await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      const symbolPair = `${symbol}-${tradingPair}`
      const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/binance.png'
      return price.bidPrice ? {
        symbol: symbolPair,
        buy: price.bidPrice,
        sell: price.askPrice,
        changeRate: price.priceChangePercent,
        changePrice: price.priceChange,
        high: price.highPrice,
        low: price.lowPrice,
        vol: price.volume,
        volValue: price.quoteVolume,
        last: price.lastPrice,
        exchangeImg: exchangeImg,
        time: new Date().getTime()
      } : {
        symbol: symbolPair,
        exchangeImg: exchangeImg,
      }
    })
    .catch((err) => {
      return false
    })
}

export const getCurrentPriceAPICoinbase = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.exchange.coinbase.com/products/${symbol}-${tradingPair}/ticker`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      return price
    }).catch((err) => {
      return false
    })
  const url1: string =
    `https://api.exchange.coinbase.com/products/${symbol}-${tradingPair}/stats`
  const price1: any = await axios
    .get(url1)
    .then((data: any) => {
      const price: any = data.data
      return price
    }).catch((err) => {
      return false
    })

  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/coinbase.png'


  return price.bid ? {
    symbol: symbolPair,
    buy: price.bid,
    sell: price.ask,
    changeRate: (((+price1.last - price1.open) / price1.open) * 100).toString(),
    changePrice: (+price1.last - price1.open).toString(),
    high: price1.high,
    low: price1.low,
    vol: price.volume_30day,
    volValue: (price1.volume_30day * price1.last).toString(),
    last: price1.last,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }

}

export const getCurrentPriceAPIFTX = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://ftx.com/api/markets/${symbol}/${tradingPair}`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.result
      return price
    }).catch((err) => {
      return false
    })

  const open = price.last / ((price.change24h) + 1)
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/fix.png'
  return price.bid ? {
    symbol: symbolPair,
    buy: price.bid.toString(),
    sell: price.ask.toString(),
    changeRate: (((+price.last - open) / open) * 100).toString(),
    changePrice: (+price.last - open).toString(),
    high: price.priceHigh24h.toString(),
    low: price.priceLow24h.toString(),
    vol: price.volumeUsd24h.toString(),
    volValue: price.quoteVolume24h.toString(),
    last: price.last.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }

}

export const getCurrentPriceAPIGateio = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://data.gateapi.io/api2/1/ticker/${symbol}_${tradingPair}`
  const result1: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/gateio.jpeg'
  return (result1.result) ? {
    symbol: symbolPair,
    buy: result1.highestBid,
    sell: result1.lowestAsk,
    changeRate: result1.percentChange,
    changePrice: (result1.last * (result1.percentChange / 100)).toString(),
    high: result1.high24hr,
    low: result1.low24hr,
    vol: result1.quoteVolume,
    volValue: result1.baseVolume,
    last: result1.last,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPICryptoCom = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.crypto.com/v2/public/get-ticker?instrument_name=${symbol}_${tradingPair}`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.result.data
      return price
    }).catch((err) => {
      return false
    })

  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/cryptocom.png'
  return price.b ? {
    symbol: symbolPair,
    buy: price.b.toString(),
    sell: price.k.toString(),
    changeRate: (price.c / price.h * 100).toString(),
    changePrice: (price.c).toString(),
    high: price.h.toString(),
    low: price.l.toString(),
    vol: price.v.toString(),
    volValue: "",
    last: price.a.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIdYdX = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.dydx.exchange/v3/stats/${symbol}-${tradingPair}`
  const symbolT = `${symbol}-${tradingPair}`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.markets[symbolT]
      return price
    }).catch((err) => {
      return false
    })
  const url2: string =
    `https://api.dydx.exchange/v3/trades/${symbol}-${tradingPair}?limit=40`
  const price2: any = await axios
    .get(url2)
    .then((data: any) => {
      const price: any = data.data.trades
      return price
    }).catch((err) => {
      return false
    })

  let countSell = 0
  let countBuy = 0
  let bid = 0
  let ask = 0
  for (let index = 0; index < price2.length; index++) {
    if (price2[index].side == "SELL") {
      ask += +price2[index].price
      countSell++
    } else {
      bid += +price2[index].price
      countBuy++
    }
  }
  bid = bid / countBuy
  ask = ask / countSell

  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/dydx.png'
  return price.open ? {
    symbol: symbolPair,
    buy: (bid).toFixed(4),
    sell: (ask).toFixed(4),
    changeRate: (((+price.close - price.open) / price.open) * 100).toString(),
    changePrice: (+price.close - price.open).toString(),
    high: price.high,
    low: price.low,
    vol: price.baseVolume,
    volValue: price.quoteVolume,
    last: price.close,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIOKEX = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://www.okx.com/api/v5/market/ticker?instId=${symbol}-${tradingPair}`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data[0]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/okex.png'
  return price.bidPx ? {
    symbol: symbolPair,
    buy: price.bidPx,
    sell: price.askPx,
    changeRate: (((+price.last - price.open24h) / price.open24h) * 100).toString(),
    changePrice: (+price.last - price.open24h).toString(),
    high: price.high24h,
    low: price.low24h,
    vol: price.vol24h,
    volValue: price.volCcy24h,
    last: price.last,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIKraken = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.kraken.com/0/public/Ticker?pair=${symbol}${tradingPair}`
  const price: any = await axios
    .get(url)
    .then((response: any) => {
      const result: any = response.data.result
      const price: any = result[Object.keys(result)[0]]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/kraken.png'
  return price.b ? {
    symbol: symbolPair,
    buy: price.b[0],
    sell: price.a[0],
    changeRate: (((price.c[0] - price.o) / price.o) * 100).toString(),
    changePrice: (price.c[0] - price.o).toString(),
    high: price.h[1],
    low: price.l[1],
    vol: price.v[1],
    volValue: (+price.v[1] * price.c[0]).toString(),
    last: price.c[0],
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }

}

export const getCurrentPriceAPIHuobiGlobal = async (symbol: String, tradingPair: String) => {
  const lowerCasePair = (`${symbol}${tradingPair}`).toLowerCase()
  const url: string =
    `https://api.huobi.pro/market/detail/merged?symbol=${lowerCasePair}`
  const price: any = await axios
    .get(url)
    .then((response: any) => {
      const price: any = response.data.tick
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/huobiglobal.png'
  return price.bid ? {
    symbol: symbolPair,
    buy: price.bid[0].toString(),
    sell: price.ask[0].toString(),
    changeRate: (((price.close - price.open) / price.open) * 100).toString(),
    changePrice: (price.close - price.open).toString(),
    high: price.high.toString(),
    low: price.low.toString(),
    vol: price.amount.toString(),
    volValue: (price.vol).toString(),
    last: price.close.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }

}

export const getCurrentPriceAPIBitfinex = async (symbol: String, tradingPair: String) => {
  const upperCasePair = (`${symbol}${tradingPair}`).toUpperCase()
  const url: string =
    `https://api-pub.bitfinex.com/v2/ticker/t${upperCasePair}`
  const price: any = await axios
    .get(url)
    .then((response: any) => {
      const price: any = response.data
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/bitfinex.png'
  return price.length > 0 ? {
    symbol: symbolPair,
    buy: price[0].toString(),
    sell: price[2].toString(),
    changeRate: price[4].toString(),
    changePrice: price[5].toString(),
    high: price[8].toString(),
    low: price[9].toString(),
    vol: price[7].toString(),
    volValue: (price[7] * price[6]).toString(),
    last: price[6].toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIMEXC = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://www.mexc.com/open/api/v2/market/ticker?symbol=${symbol}_${tradingPair}`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data[0]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/mexc.png'
  return price.bid ? {
    symbol: symbolPair,
    buy: price.bid,
    sell: price.ask,
    changeRate: (((+price.last - price.open) / price.open) * 100).toString(),
    changePrice: (+price.last - price.open).toString(),
    high: price.high,
    low: price.low,
    vol: price.volume,
    volValue: price.volume * price.last,
    last: price.last,
    exchangeImg: 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/mexc.png',
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIGemini = async (symbol: String, tradingPair: String) => {
  const url1: string =
    `https://api.gemini.com/v1/pubticker/${symbol.toLowerCase()}${tradingPair.toLowerCase()}`
  const price1: any = await axios
    .get(url1)
    .then((data: any) => {
      const price: any = data.data
      return price
    }).catch((err) => {
      return false
    })
  const url2: string =
    `https://api.gemini.com/v2/ticker/${symbol.toLowerCase()}${tradingPair.toLowerCase()}`
  const price2: any = await axios
    .get(url2)
    .then((data: any) => {
      const price: any = data.data
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/gemini.jpeg'
  return price1.bid ? {
    symbol: symbolPair,
    buy: price1.bid,
    sell: price1.ask,
    changeRate: (((+price1.last - price2.open) / price2.open) * 100).toString(),
    changePrice: (+price1.last - price2.open).toString(),
    high: price2.high,
    low: price2.low,
    vol: price1.volume[symbol.toString()],
    volValue: price1.volume[tradingPair.toString()],
    last: price1.last,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIDigifinex = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://openapi.digifinex.com/v3/ticker?symbol=${symbol}_${tradingPair}`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.ticker[0]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/digifinex.svg'
  return (result.buy) ? {
    symbol: symbolPair,
    buy: (result.buy).toString(),
    sell: (result.sell).toString(),
    changeRate: (result.change).toString(),
    changePrice: (result.last * (result.change / 100)).toString(),
    high: (result.high).toString(),
    low: (result.low).toString(),
    vol: (result.vol).toString(),
    volValue: (result.base_vol).toString(),
    last: (result.last).toString(),
    time: new Date().getTime(),
    exchangeImg: exchangeImg,
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIBibox = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.bibox.com/v3/mdata/ticker?pair=${symbol}_${tradingPair}`
  const price1: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.result
      return price
    }).catch((err) => {
      return false
    })
  const url2: string =
    `https://api.bibox.com/v3/mdata/market?pair=${symbol}_${tradingPair}`
  const price2: any = await axios
    .get(url2)
    .then((data: any) => {
      const price: any = data.data.result
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/bibox.svg'
  return price1.buy ? {
    symbol: symbolPair,
    buy: price1.buy,
    sell: price1.sell,
    changeRate: price2.percent.toString(),
    changePrice: price2.change.toString(),
    high: price1.high.toString(),
    low: price1.low.toString(),
    vol: price2.vol24H.toString(),
    volValue: price2.amount.toString(),
    last: price2.last.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIBitMart = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api-cloud.bitmart.com/spot/v1/ticker?symbol=${symbol}_${tradingPair}`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data.tickers[0]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/bitmart/535617bf67de3d44e6f697c03ff12d2d.bitmart.png'
  return (result) ? {
    symbol: symbolPair,
    buy: result.best_bid,
    sell: result.best_ask,
    changeRate: (((+result.close_24h - result.open_24h) / result.open_24h) * 100).toString(),
    changePrice: (+result.close_24h - result.open_24h).toString(),
    high: result.high_24h,
    low: result.low_24h,
    vol: (result.base_volume_24h).toString(),
    volValue: (result.quote_volume_24h).toString(),
    last: result.last_price,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIByBit = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api-testnet.bybit.com/v2/public/tickers?symbol=${symbol}${tradingPair}`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.result[0]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/bybit.jpeg'
  return (result) ? {
    symbol: symbolPair,
    buy: result.bid_price,
    sell: result.ask_price,
    changeRate: (result.price_24h_pcnt * 100).toString(),
    changePrice: (result.last_price * result.price_24h_pcnt).toString(),
    high: result.high_price_24h,
    low: result.low_price_24h,
    vol: (result.volume_24h).toString(),
    volValue: (result.total_volume).toString(),
    last: result.last_price,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPILBank = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.lbkex.com/v2/ticker/24hr.do?symbol=${symbol.toLowerCase()}_${tradingPair.toLowerCase()}`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data[0].ticker
      return price
    }).catch((err) => {
      return false
    })
  const url1: string =
    `https://api.lbkex.com/v2/depth.do?symbol=${symbol.toLowerCase()}_${tradingPair.toLowerCase()}&size=1`
  const price1: any = await axios
    .get(url1)
    .then((data: any) => {
      const price: any = data.data.data
      return price
    }).catch((err) => {
      return false
    })

  const open = price.latest / ((price.change / 100) + 1)
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/lbank.webp'
  return (price.latest) ? {
    symbol: symbolPair,
    buy: price1.bids[0][0],
    sell: price1.asks[0][0],
    changeRate: (((+price.latest - open) / open) * 100).toString(),
    changePrice: (+price.latest - open).toString(),
    high: price.high,
    low: price.low,
    vol: (price.vol).toString(),
    volValue: (price.turnover).toString(),
    last: price.latest,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPICoinflex = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://v2api.coinflex.com/v3/tickers?marketCode=${symbol}-${tradingPair}`
  const price: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data[0]
      return price
    }).catch((err) => {
      return false
    })
  const url1: string =
    `https://v2api.coinflex.com/v3/depth?marketCode=${symbol}-${tradingPair}&level=1`
  const price1: any = await axios
    .get(url1)
    .then((data: any) => {
      const price: any = data.data.data
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/coinflex.jpeg'
  return (price.high24h) ? {
    symbol: symbolPair,
    buy: (price1.bids[0][0]).toString(),
    sell: (price1.asks[0][0]).toString(),
    changeRate: +price.markPrice ?
      (((+price.markPrice - price.open24h) / price.open24h) * 100).toString() : "",
    changePrice: +price.markPrice ?
      (+price.markPrice - price.open24h).toString() : "",
    high: price.high24h,
    low: price.low24h,
    vol: (price.currencyVolume24h).toString(),
    volValue: (price.volume24h).toString(),
    last: price.markPrice,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIOkCoin = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://www.okcoin.com/api/spot/v3/instruments/${symbol}-${tradingPair}/ticker`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/okcoin.webp'
  return (result) ? {
    symbol: symbolPair,
    buy: result.bid,
    sell: result.ask,
    changeRate: (((+result.last - result.open_24h) / result.open_24h) * 100).toString(),
    changePrice: (result.last - result.open_24h).toString(),
    high: result.high_24h,
    low: result.low_24h,
    vol: (result.base_volume_24h).toString(),
    volValue: (result.quote_volume_24h).toString(),
    last: result.last,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIBigOne = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://big.one/api/v3/asset_pairs/${symbol}-${tradingPair}/ticker`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/bigone.png'
  return (result) ? {
    symbol: symbolPair,
    buy: result.bid.price,
    sell: result.ask.price,
    changeRate: (((+result.close - result.open) / result.open) * 100).toString(),
    changePrice: result.daily_change,
    high: result.high,
    low: result.low,
    vol: (result.volume).toString(),
    volValue: (result.volume * result.close).toString(),
    last: result.close,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIFmfwio = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.fmfw.io/api/3/public/ticker?symbols=${symbol}${tradingPair}`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data[`${symbol}${tradingPair}`]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/fmfwio.png'
  return (result) ? {
    symbol: symbolPair,
    buy: result.bid,
    sell: result.ask,
    changeRate: (((+result.last - result.open) / result.open) * 100).toString(),
    changePrice: (result.last - result.open).toString(),
    high: result.high,
    low: result.low,
    vol: (result.volume).toString(),
    volValue: (result.volume_quote).toString(),
    last: result.last,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIBkex = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.bkex.com/v2/q/tickers?symbol=${symbol}_${tradingPair}`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data.data[0]
      return price
    }).catch((err) => {
      return false
    })
  const url2: string =
    `https://api.bkex.com/v2/q/depth?symbol=${symbol}_${tradingPair}&depth=1`
  const result2: any = await axios
    .get(url2)
    .then((data: any) => {
      const price: any = data.data.data
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/bkex.png'
  return (result) ? {
    symbol: symbolPair,
    buy: result2.bid[0][0],
    sell: result2.ask[0][0],
    changeRate: (((+result.close - result.open) / result.open) * 100).toString(),
    changePrice: (result.close - result.open).toString(),
    high: (result.high).toString(),
    low: (result.low).toString(),
    vol: (result.volume).toString(),
    volValue: (result.volume * result.close).toString(),
    last: (result.close).toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIHitBtc = async (symbol: String, tradingPair: String) => {
  const url: string =
    `https://api.hitbtc.com/api/3/public/ticker?symbols=${symbol}${tradingPair}`
  const result: any = await axios
    .get(url)
    .then((data: any) => {
      const price: any = data.data[`${symbol}${tradingPair}`]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/hitbtc.png'
  return (result) ? {
    symbol: symbolPair,
    buy: result.bid,
    sell: result.ask,
    changeRate: (((+result.last - result.open) / result.open) * 100).toString(),
    changePrice: (result.last - result.open).toString(),
    high: result.high,
    low: result.low,
    vol: (result.volume).toString(),
    volValue: (result.volume_quote).toString(),
    last: result.last,
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPIBittrex = async (symbol: String, tradingPair: String) => {
  const upperCasePair = (`${symbol}-${tradingPair}`).toUpperCase()
  const bidAskUrl: string =
    `https://api.bittrex.com/v3/markets/${upperCasePair}/ticker`
  const bidAsk: any = await axios
    .get(bidAskUrl)
    .then((response: any) => {
      const price: any = response.data
      return price
    }).catch((err) => {
      return false
    })
  const OHLCUrl: string =
    `https://api.bittrex.com/v3/markets/${upperCasePair}/summary`
  const OHLC: any = await axios
    .get(OHLCUrl)
    .then((response: any) => {
      const result: any = response.data
      return result
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/bittrex.jpeg'
  return bidAsk.bidRate && OHLC.volume ? {
    symbol: symbolPair,
    buy: bidAsk.bidRate.toString(),
    sell: bidAsk.askRate.toString(),
    changeRate: OHLC.percentChange.toString(),
    changePrice: (bidAsk.lastTradeRate - (bidAsk.lastTradeRate / (1 + (OHLC.percentChange / 100)))).toString(),
    high: OHLC.high.toString(),
    low: OHLC.low.toString(),
    vol: OHLC.volume.toString(),
    volValue: OHLC.quoteVolume.toString(),
    last: bidAsk.lastTradeRate.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }

}

export const getCurrentPriceAPIBtse = async (symbol: String, tradingPair: String) => {
  const upperCasePair = (`${symbol}-${tradingPair}`).toUpperCase()
  const url: string =
    `https://api.btse.com/spot/api/v3.2/market_summary?symbol=${upperCasePair}`
  const price: any = await axios
    .get(url)
    .then((response: any) => {
      const price: any = response.data[0]
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/btse.png'
  return price ? {
    symbol: symbolPair,
    buy: price.highestBid.toString(),
    sell: price.lowestAsk.toString(),
    changeRate: price.percentageChange.toString(),
    changePrice: (price.last - (price.last / (1 + (price.percentageChange / 100)))).toString(),
    high: price.high24Hr.toString(),
    low: price.low24Hr.toString(),
    vol: price.volume.toString(),
    volValue: (price.volume * price.last).toString(),
    last: price.last.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}
export const getCurrentPriceAPIHoo = async (symbol: String, tradingPair: String) => {
  const upperCasePair = (`${symbol}-${tradingPair}`).toUpperCase()
  let ticker = null
  let bidAsk = null
  const spotUrl: string =
    `https://api.hoolgd.com/open/v1/tickers/market?symbol=${upperCasePair}`
  const spotPrice: any = await axios
    .get(spotUrl)
    .then((response: any) => {
      const price: any = response.data.data
      return price
    }).catch((err) => {
      return false
    })

  if (spotPrice.length > 0) {
    const depthUrl: string =
      `https://api.hoolgd.com/open/v1/depth/market?symbol=${upperCasePair}`
    const depthPrice: any = await axios
      .get(depthUrl)
      .then((response: any) => {
        const price: any = response.data.data
        return price
      }).catch((err) => {
        return false
      })
    ticker = spotPrice[0]
    bidAsk = depthPrice

  } else {
    const innovateUrl: string =
      `https://api.hoolgd.com/open/innovate/v1/tickers/market?symbol=${upperCasePair}`
    const innovatePrice: any = await axios
      .get(innovateUrl)
      .then((response: any) => {
        const price: any = response.data.data
        return price
      }).catch((err) => {
        return false
      })
    const depthUrl: string =
      `https://api.hoolgd.com/open/innovate/v1/depth/market?symbol=${upperCasePair}`
    const depthPrice: any = await axios
      .get(depthUrl)
      .then((response: any) => {
        const price: any = response.data.data
        return price
      }).catch((err) => {
        return false
      })
    ticker = innovatePrice[0]
    bidAsk = depthPrice
  }

  const open = ticker.price - ticker.change
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/hoo.png'
  return ticker ? {
    symbol: symbolPair,
    buy: bidAsk.bids[0].price.toString(),
    sell: bidAsk.asks[0].price.toString(),
    changeRate: (((+ticker.price - open) / open) * 100).toString(),
    changePrice: ticker.change.toString(),
    high: ticker.high.toString(),
    low: ticker.low.toString(),
    vol: ticker.volume.toString(),
    volValue: ticker.amount.toString(),
    last: ticker.price.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}

export const getCurrentPriceAPICoinTiger = async (symbol: String, tradingPair: String) => {
  const lowerCasePair = (`${symbol}${tradingPair}`).toLowerCase()
  const url: string =
    `https://api.cointiger.com/exchange/trading/api/market/detail?symbol=${lowerCasePair}`
  const price: any = await axios
    .get(url)
    .then((response: any) => {
      const price = response.data.data ? response.data.data.trade_ticker_data.tick : null
      return price
    }).catch((err) => {
      return false
    })
  const bidAskUrl: string =
    `https://api.cointiger.com/exchange/trading/api/market/depth?symbol=${lowerCasePair}&type=step0`
  const bidAskPrice: any = await axios
    .get(bidAskUrl)
    .then((response: any) => {
      let price = null
      if (response.data.data) {
        price = {
          buy: response.data.data.depth_data.tick.buys[0][0],
          sell: response.data.data.depth_data.tick.asks[0][0]
        }
      }
      return price
    }).catch((err) => {
      return false
    })
  const symbolPair = `${symbol}-${tradingPair}`
  const exchangeImg = 'https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/exchange/cointiger.png'
  return price ? {
    symbol: symbolPair,
    buy: bidAskPrice.buy.toString(),
    sell: bidAskPrice.sell.toString(),
    changeRate: (price.rose * 100).toString(),
    changePrice: (price.close - price.open).toString(),
    rose: price.rose.toString(),
    high: price.high.toString(),
    low: price.low.toString(),
    vol: price.vol.toString(),
    volValue: price.amount.toString(),
    last: price.close.toString(),
    exchangeImg: exchangeImg,
    time: new Date().getTime()
  } : {
    symbol: symbolPair,
    exchangeImg: exchangeImg
  }
}