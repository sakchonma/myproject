import { contractsLootBox, contractsLootBoxKey, web3 } from "../web3"
import { getTransactions, sendTransaction, sendTransactionByManual, getCurrentGasPrice, sendTransactionWithoutConfirm } from "../../middlewares/sendTransaction"
import { getWorker } from "../../services/privkey"
import Web3 from 'web3'

const createBox = (
  items: Array<any>
) => {
  return new Promise(async (resolve, reject) => {
    try {
      let lootBoxItem = []
      for (let i = 0; i < items.length; i++) {
        lootBoxItem.push({
          itemName: items[i].itemName,
          probability: items[i].probability.toString()
        })
      }
      const _createBox = contractsLootBox
        .methods
        .createBox(lootBoxItem)
      const res: any = await sendTransaction(_createBox, process.env.LOOTBOX_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getBalanceByAddress = (address: string) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getBalanceByAddress = contractsLootBox
        .methods
        .balanceByAddress(address)
      const res: any = await getTransactions(_getBalanceByAddress, process.env.LOOTBOX_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const mintBoxKey = (
  _boxId: string,
  _to: string,
  _amount: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _mintBoxKey = contractsLootBox
        .methods
        .mintBoxKey(_boxId, _to, _amount)
      const res: any = await sendTransaction(_mintBoxKey, process.env.LOOTBOX_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const canMintBoxKey = async (
  data: any,
) => {
  try {
    const currentGasPrice = await getCurrentGasPrice()

    const getGasPrice = web3.utils.toWei(
      currentGasPrice.rapidgaspricegwei.toString(),
      "gwei"
    )

    let totalEstimateGas = Web3.utils.toBN(0)
    const worker = await getWorker()
    const balance: any = await getBalanceByAddress(data.address)
    for (let i = 0; i < data.keyFor.length; i++) {
      const estimateGasMintBoxKey = await contractsLootBox
        .methods
        .mintBoxKey(data.boxId, data.keyFor[i].address, data.keyFor[i].amount)
        .estimateGas({
          from: worker.address || "",
        });
      const gas = (Web3.utils.toBN(estimateGasMintBoxKey).mul(Web3.utils.toBN(getGasPrice.toString())))
      totalEstimateGas = totalEstimateGas.add(gas)
    }

    const diffBalance = Web3.utils.toBN(balance).cmp(totalEstimateGas)
    if (diffBalance == -1) {
      return false
    }
    return true
  } catch (err) {
    throw err
  }
}

const canCreateBox = async (
  address,
  items
) => {
  try {

    const balance: any = await getBalanceByAddress(address)
    if (parseFloat(balance) == 0) {
      return false
    }

    const currentGasPrice = await getCurrentGasPrice()

    const getGasPrice = web3.utils.toWei(
      currentGasPrice.rapidgaspricegwei.toString(),
      "gwei"
    )

    const estimateGasCreateBox = await contractsLootBox
      .methods
      .createBox(items)
      .estimateGas({
        from: address || "",
      });
    const totalGas = Web3.utils.toBN(estimateGasCreateBox).mul(Web3.utils.toBN(getGasPrice.toString()))
    const diffBalance = Web3.utils.toBN(balance).cmp(totalGas)
    if (diffBalance == -1) {
      return false
    }
    return true
  } catch (err) {
    throw err
  }
}

const canCreateBoxForBoxOwner = async (
  items,
  address,
  uri
) => {
  try {

    const balance: any = await getBalanceByAddress(address)
    if (parseFloat(balance) == 0) {
      return false
    }

    const currentGasPrice = await getCurrentGasPrice()

    const getGasPrice = web3.utils.toWei(
      currentGasPrice.rapidgaspricegwei.toString(),
      "gwei"
    )

    const worker = await getWorker()
    const estimateGasCreateBox = await contractsLootBox
      .methods
      .createBox(items, address, uri)
      .estimateGas({
        from: worker.address || "",
      });
    const totalGas = Web3.utils.toBN(estimateGasCreateBox).mul(Web3.utils.toBN(getGasPrice.toString()))
    const diffBalance = Web3.utils.toBN(balance).cmp(totalGas)
    if (diffBalance == -1) {
      return false
    }
    return true
  } catch (err) {
    throw err
  }
}

const createBoxForBoxOwner = (
  items: Array<any>,
  address: string,
  uri: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _createBoxForOwner = contractsLootBox
        .methods
        .createBox(items, address, uri)
      const res: any = await sendTransactionWithoutConfirm(_createBoxForOwner, process.env.LOOTBOX_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  createBox,
  getBalanceByAddress,
  mintBoxKey,
  canMintBoxKey,
  canCreateBox,
  canCreateBoxForBoxOwner,
  createBoxForBoxOwner
}
