import { getTransactions, getTransactionsMultiChain } from "../../middlewares/sendTransaction"
import { web3 } from "../web3"
import Web3 from "web3";
import abiPowerfulERC20 from '../../abi/PowerfulERC20.json'
import { AbiItem } from "web3-utils"
import { multiChain } from "../../helpers/multiChain"

const balanceOf = (
  tokenAddress: string,
  address: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _balanceOf = new web3.eth.Contract(
        abiPowerfulERC20.abi as AbiItem[],
        tokenAddress
      )
        .methods
        .balanceOf(address)
      const res: any = await getTransactions(_balanceOf, tokenAddress)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const balanceOfMuliChain = (
  tokenAddress: string,
  address: string,
  chain: string,
  feature: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const contract = await multiChain(chain, feature)
      const _balanceOf = new web3.eth.Contract(
        abiPowerfulERC20.abi as AbiItem[],
        tokenAddress
      )
        .methods
        .balanceOf(address)
      const res: any = await getTransactionsMultiChain(_balanceOf, tokenAddress, contract.rpcUrlGet)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const allowance = (
  tokenAddress: string,
  address: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _allowance = new web3.eth.Contract(
        abiPowerfulERC20.abi as AbiItem[],
        tokenAddress
      )
        .methods
        .allowance(address, process.env.BALANCE_VALUT_ADDRESS)
      const res: any = await getTransactions(_allowance, tokenAddress)
      if (res === false) {
        reject("Smart contract error")
      }
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const allowanceMultiChain = (
  tokenAddress: string,
  address: string,
  chain: string,
  feature: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const contract = await multiChain(chain, feature)
      const _allowance = new web3.eth.Contract(
        abiPowerfulERC20.abi as AbiItem[],
        tokenAddress
      )
        .methods
        .allowance(address, contract.balanceVaultAddress)
        const res: any = await getTransactionsMultiChain(_allowance, tokenAddress, contract.rpcUrlGet)
      if (res === false) {
        reject("Smart contract error")
      }
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

export {
  balanceOf,
  balanceOfMuliChain,
  allowance,
  allowanceMultiChain
}