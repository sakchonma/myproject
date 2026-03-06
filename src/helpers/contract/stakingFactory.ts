import { getTransactions, getTransactionsMultiChain, sendTransaction } from "../../middlewares/sendTransaction"
import { multiChain } from "../../helpers/multiChain"
import Web3 from "web3";

const createStakingContract = (
  tokenAddress: string,
  startDate: number,
  endDate: number,
  userStakeLimit: number,
  poolStakeLimit: number,
  percentage: number,
  stakingOwner: string,
  chain: string,
  feature: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const poolStakeLimits = Web3.utils.toWei(poolStakeLimit.toString(), 'ether')
      const userStakeLimits = Web3.utils.toWei(userStakeLimit.toString(), 'ether')
      const contract = await multiChain(chain, feature)
      const _createStakingContract = contract.contractFactoryService
        .methods
        .createStakingContract(tokenAddress, startDate, endDate, userStakeLimits, poolStakeLimits, percentage, stakingOwner)
      const res: any = await sendTransaction(_createStakingContract, contract.factoryAddress)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getOwnerStakedCreated = (fromBlock, chain, feature) => {
  return new Promise(async function (resolve, reject) {
    try {
      const contract = await multiChain(chain, feature)
      contract.contractFactoryService.getPastEvents('StakingContractCreated',
        {
          fromBlock: fromBlock,
          toBlock: fromBlock
        },
        function (error, events) {
          const eventsFromContract: any = events
          if (eventsFromContract.length > 0) {
            resolve(eventsFromContract[0].returnValues.stakingAddress);
          } else {
            reject('Not found');
          }
        });
    } catch (error) {
      reject(error);
    }
  });
};

const calculateReward = (
  poolStakeLimit: number,
  percentage: number,
  duration: number,
  chain: string,
  feature: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const poolStakeLimits = Web3.utils.toWei(poolStakeLimit.toString(), 'ether')
      const contract = await multiChain(chain, feature)
      const _calculate = contract.contractFactoryService
        .methods
        .calculatePoolRewardAmount(
          poolStakeLimits,
          percentage,
          duration
        )
      console.log("contract", contract.rpcUrlGet)
      console.log("factoryAddress", contract.factoryAddress)
      const res: any = await getTransactionsMultiChain(_calculate, contract.factoryAddress, contract.rpcUrlGet)
      console.log("res", res)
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
  createStakingContract,
  getOwnerStakedCreated,
  calculateReward
}