import Web3 from 'web3'
import {
  AbiItem
} from 'web3-utils'
import abiICOFactoryService from '../abi/ICOFactory.json'
import abiStakingFactoryService from '../abi/StakingFactory.json'
import ChainModel from "../models/chain"
import { MULTI_CHAIN } from "../consts/ico"
import { FEATURE } from "../consts/feature"
import {
  getRpcFaster,
} from "../helpers/rpc"

export const multiChain = async (chain: string, feature: string) => {
  const rpcFasterData = await getRpcFaster(chain)
  const chainData = await ChainModel.findOne({ _id: chain }).select({ name: 1 }).lean()
  const web3 = new Web3(new Web3.providers.HttpProvider(rpcFasterData.rpcUrl || ''))
  let factoryAddress = null
  let contractFactoryService = null
  let balanceVaultAddress = null
  let rpcUrlGet = null
  if (feature == FEATURE[1]) {
    switch (chainData.name) {
      case MULTI_CHAIN[0]:
        factoryAddress = process.env.ICO_FACTORY_BINANCE_ADDRESS
        balanceVaultAddress = process.env.BALANCE_VALUT_BINANCE_ADDRESS
        break;
      case MULTI_CHAIN[1]:
      case MULTI_CHAIN[2]:
        factoryAddress = process.env.ICO_FACTORY_ADDRESS
        balanceVaultAddress = process.env.BALANCE_VALUT_ADDRESS
        break;
    }
    contractFactoryService = new web3.eth.Contract(
      abiICOFactoryService.abi as AbiItem[],
      factoryAddress
    )
    rpcUrlGet = rpcFasterData.rpcUrl
  } else if (feature == FEATURE[2]) {
    switch (chainData.name) {
      case MULTI_CHAIN[0]:
        factoryAddress = process.env.STAKING_FACTORY_BINANCE_ADDRESS
        balanceVaultAddress = process.env.BALANCE_VALUT_BINANCE_ADDRESS
        break;
      case MULTI_CHAIN[1]:
      case MULTI_CHAIN[2]:
        factoryAddress = process.env.STAKING_FACTORY_ADDRESS
        balanceVaultAddress = process.env.BALANCE_VALUT_ADDRESS
        break;
    }
    contractFactoryService = new web3.eth.Contract(
      abiStakingFactoryService.abi as AbiItem[],
      factoryAddress
    )
    rpcUrlGet = rpcFasterData.rpcUrl
  }

  return { contractFactoryService: contractFactoryService, factoryAddress: factoryAddress, balanceVaultAddress: balanceVaultAddress, rpcUrlGet: rpcUrlGet, web3: web3 }
}

export const getWeb3Provider = async (chain: string,) => {
  const rpcFasterData = await getRpcFaster(chain)
  const web3 = new Web3(new Web3.providers.HttpProvider(rpcFasterData.rpcUrl || ''))
  return web3
}