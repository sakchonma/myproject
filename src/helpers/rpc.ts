
import axios from "axios";
import ChainModel from "../models/chain"
import ChainListModel from "../models/chainList"
import {
  redisClient,
  promisify
} from "./redisClient"
const instance = axios.create();

const getRpcFaster = async (chain: string) => {
  try {
    const emptyChainList = {
      networkName: "",
      rpcUrl: "",
      currencySymbol: "",
      blockExplorerUrl: "",
      chain: "",
      chainId: "",
      chainName: "",
    }
    if (!chain) {
      return emptyChainList
    }
    const getAsync = promisify(redisClient.get).bind(redisClient)
    let rpcFasterRedis = await getAsync("rpcFasterRedis" + chain);
    let rpcFasterRedisCollect = JSON.parse(rpcFasterRedis)

    const chainData: any = await ChainModel.findOne({
      _id: chain,
      active: true
    }).select({ _id: 1, chainId: 1, name: 1 }).lean()
    if (!chainData) {
      throw `Chain not found`
    }

    if (rpcFasterRedis === null) {
      const rpc = await getTimeRpc(chainData._id, chainData.chainId);
      let rpcSuccess: string = ""

      const rpcFaster = rpc
        .filter((data: any) => data.status === 200)
        .sort((a: any, b: any) => a.response_time - b.response_time)[0];

      if (!rpcFaster) {
        return emptyChainList
      }
      rpcSuccess = rpcFaster.url

      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync("rpcFasterRedis" + chain, 500, JSON.stringify(rpcSuccess));
      rpcFasterRedisCollect = rpcSuccess
    }
    const chainListData: any = await ChainListModel.findOne({
      rpcUrl: rpcFasterRedisCollect,
    }).lean()
    return {
      networkName: chainListData.networkName,
      rpcUrl: chainListData.rpcUrl,
      currencySymbol: chainListData.currencySymbol,
      blockExplorerUrl: chainListData.blockExplorerUrl,
      chain: chainData._id,
      chainId: chainData.chainId,
      chainName: chainData.name,
    }
  } catch (error: any) {
    console.log(error.message)
    throw error
  }
}

const getTimeRpc = async (chain: string, chainId: number) => {
  try {
    const rpcUrl: any = await ChainListModel.find({
      chain: chain,
    }).select({ rpcUrl: 1 }).lean()

    const collectUrl: any = [];
    const startTime = performance.now();
    for (let i = 0; i < rpcUrl.length; i++) {
      const url: string = rpcUrl[i].rpcUrl;
      await instance
        .post(url, {
          jsonrpc: "2.0",
          method: "eth_blockNumber",
          params: [],
          id: chainId,
        })
        .then((response) => {
          const duration = performance.now() - startTime;
          collectUrl.push({
            response_time: duration,
            url: url,
            status: response.status,
            response: response.data,
          });
        })
        .catch((error) => {
          collectUrl.push({
            response_time: 0,
            url: url,
            status: 404,
            response: error.message,
          });
        });
    }
    return collectUrl
  } catch (error) {
    console.error(error)
    return false;
  }
}

const findChainIdByName = async (onChain: string) => {
  const chainDataId = await ChainModel.findOne({ name: onChain }).select({ _id: 1 }).lean()
  return chainDataId._id
}

export {
  getRpcFaster,
  findChainIdByName
}