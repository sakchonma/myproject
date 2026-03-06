import { getIcoFromContractAndRedis } from "../../helpers/ico"
import Web3 from "web3"
import { SORTLISTTYPE } from "../../consts/ico"
import { redisClient, promisify } from "../../helpers/redisClient"
import IcoModel from "../../models/ico"

export const setIco = async (data?: any) => {
  if (!data) {
    return []
  }
  let icos = []
  for (let index = 0; index < data.length; index++) {
    const getAmountStableCoin = await getIcoFromContractAndRedis(data[index]._id, data[index].icoTemp.icoAddress)
    let totalBuyingLimitCal
    if (getAmountStableCoin) {
      const stableCoinAmount = Web3.utils.fromWei(getAmountStableCoin.stableCoinAmount.toString(), 'ether')
      totalBuyingLimitCal = data[index].fundraiseGoal - +stableCoinAmount
    }
    let roundPaid = []
    for (let j = 0; j < data[index].roundPaid.length; j++) {
      roundPaid.push({
        _id: data[index].roundPaid[j]._id,
        portion: data[index].roundPaid[j].portion,
        interval: (new Date(data[index].roundPaid[j].interval)).getTime()
      })
    }
    icos.push({
      _id: data[index]._id,
      icon: data[index].icon,
      headerImg: data[index].headerImg ? data[index].headerImg : '',
      thumbnail: data[index].thumbnail ? data[index].thumbnail : '',
      nameIco: data[index].nameIco,
      nameTokenIco: data[index].nameTokenIco,
      addressTokenIco: data[index].addressTokenIco,
      symbol: data[index].symbol,
      whitePaper: data[index].whitePaper,
      onePager: data[index].onePager,
      tokenomics: data[index].tokenomics,
      fundraiseGoal: data[index].fundraiseGoal,
      view: data[index].view,
      tags: data[index].tags,
      saleEnd: (new Date(data[index].saleEnd)).getTime(),
      descriptionMutiple: data[index].descriptionMutiple,
      contacts: data[index].contacts,
      rate: data[index].rate,
      limitBuyingPerUser: data[index].limitBuyingPerUser,
      saleStart: (new Date(data[index].saleStart)).getTime(),
      roundPaid: roundPaid,
      icoTemp: data[index].icoTemp,
      addressTokenStableCoin: data[index].stableCoin ? data[index].stableCoin.addressCoin : data[index].addressTokenStableCoin,
      symbolStableCoin: data[index].stableCoin ? data[index].stableCoin.symbol : data[index].symbolStableCoin,
      stableCoin: data[index].stableCoin ? data[index].stableCoin._id : '',
      imageStableCoin: data[index].stableCoin ? data[index].stableCoin.image : '',
      totalBuyingLimit: totalBuyingLimitCal ? totalBuyingLimitCal : 0,
      icoAddress: data[index].icoAddress ? data[index].icoAddress : '',
      isSwapToken: data[index].isSwapToken ? data[index].isSwapToken : false,
      isPublish: data[index].isPublish ? data[index].isPublish : false,
      onChainId: data[index].onChainId ? data[index].onChainId._id : '',
      onChain: data[index].onChainId ? data[index].onChainId.name : data[index].onChain,
      chainId: data[index].onChainId ? data[index].onChainId.chainId : data[index].chainId,
      imageChain: data[index].onChainId ? data[index].onChainId.image : ''
    })
  }
  return icos
}

export const checkSortList = async (sortList: String) => {
  if (!sortList) {
    return true
  }
  let indexsortList = 0
  if (sortList) {
    indexsortList = SORTLISTTYPE.findIndex((sortFind: any) => {
      return sortFind.toString() === sortList.toString()
    })
    if (indexsortList < 0) {
      return false
    }
  }
  return true
}

export const getListICORadis = async (
  nameRadis: string,
  query?: any,
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisResult = await getAsync(nameRadis)
    if (redisResult === null) {

      const response = await getListICO(query)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 120, JSON.stringify(response))

        return response;
      } else {
        throw `getListICORadis error`
      }
    }
    return JSON.parse(redisResult)
  } catch (error) {
    throw error
  }
}

export const getListICO = async (
  query?: any
) => {
  return {
    data: await IcoModel
      .find(query)
      .populate({
        path: 'icoTemp',
        select: 'icoAddress isSubscript'
      })
      .populate({
        path: "stableCoin",
        select: "image symbol addressCoin"
      })
      .populate({
        path: "onChainId",
        select: "name chainId image"
      })
  }
}