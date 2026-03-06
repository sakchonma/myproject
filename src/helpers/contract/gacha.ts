import { contractsGachaponService } from "../web3"
import { getTransactions, sendTransaction, sendTransactionByManual } from "../../middlewares/sendTransaction"
import Web3 from 'web3'
import { web3 } from "../web3"
import abiNFT1155Service from "../../abi/NFT1155.json"
import { AbiItem } from "web3-utils"
const getGachaCreated = (gachaOwner, fromBlock) => {
  return new Promise(async function (resolve, reject) {
    try {
      contractsGachaponService.getPastEvents('GachaponCreated',
        {
          fromBlock: fromBlock,
          toBlock: fromBlock,
          // topics: [Web3.utils.sha3("GachaponCreated(uint256,address,uint256)"),Web3.utils.padLeft(Web3.utils.toHex("1"),64), Web3.utils.padLeft(Web3.utils.toHex(gachaOwner),64)]
          topics: [Web3.utils.sha3("GachaponCreated(uint256,address,uint256,bool)"), , Web3.utils.padLeft(Web3.utils.toHex(gachaOwner), 64)]
        },
        function (error, events) {
          const eventsFromContract: any = events
          if (eventsFromContract.length > 0) {
            resolve(eventsFromContract[0].returnValues.gachaId);
          } else {
            reject('Not found');
          }
        });
    } catch (error) {
      reject(error);
    }
  });
};
const getGachaRequestId = (userAddress, fromBlock, gachaId) => {
  return new Promise(async function (resolve, reject) {
    try {
      contractsGachaponService.getPastEvents('GachaponBought',
        {
          fromBlock: fromBlock,
          toBlock: fromBlock,
          topics: [Web3.utils.sha3("GachaponBought(uint256,address,uint256,uint256,uint256,uint256)"), Web3.utils.padLeft(Web3.utils.toHex(gachaId), 64), Web3.utils.padLeft(Web3.utils.toHex(userAddress), 64)]
        },
        function (error, events) {
          const eventsFromContract: any = events
          if (eventsFromContract.length > 0) {
            resolve(eventsFromContract[0].returnValues.requestId.toString());
          } else {
            reject('Not found');
          }
        });
    } catch (error) {
      reject(error);
    }
  });
};
const getClaimItems = (
  requestId: string,
  contractGachaId: number,
  userAddress: string
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getClaimItems = contractsGachaponService
        .methods
        .getRandomInfos(requestId)
      const res: any = await getTransactions(_getClaimItems, process.env.GACHAPON_ADDRESS)
      if (userAddress === res.user && contractGachaId === +(res.gachaId)) {
        resolve(res)
      }
      resolve(false)
    } catch (err) {
      reject(err)
    }
  })
}
const removeGachaItem = (
  contractGachaId: number,
  gachaIdx: number,
  itemsId: number,
  fee: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fees = Web3.utils.toWei(fee.toString(), 'ether')
      const _removeGachaItem = contractsGachaponService
        .methods
        .removeGachaponItems(contractGachaId, gachaIdx, itemsId, fees)
      const res: any = await sendTransaction(_removeGachaItem, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}
const setCreationFees = (
  fee: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fees = Web3.utils.toWei(fee.toString(), 'ether')
      const _setCreationFees = contractsGachaponService
        .methods
        .setCreationFees(fees)
      const res: any = await sendTransaction(_setCreationFees, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const setItemFees = (
  fee: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fees = Web3.utils.toWei(fee.toString(), 'ether')
      const _setItemFees = contractsGachaponService
        .methods
        .setItemFees(fees)
      const res: any = await sendTransaction(_setItemFees, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}
//get creation fee
const getCreationFees = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getCreationFees = contractsGachaponService
        .methods
        .creationFees()
      const res: any = await getTransactions(_getCreationFees, process.env.GACHAPON_ADDRESS)
      const fromWei = Web3.utils.fromWei(res)
      resolve(+fromWei)
    } catch (err) {
      reject(err)
    }
  })
}
const getItemFees = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getItemFees = contractsGachaponService
        .methods
        .itemFees()
      const res: any = await getTransactions(_getItemFees, process.env.GACHAPON_ADDRESS)
      const fromWei = Web3.utils.fromWei(res)
      resolve(+fromWei)
    } catch (err) {
      reject(err)
    }
  })
}

const getGachaponInfo = (
  contractGachaId: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getGachaponInfo = contractsGachaponService
        .methods
        .getGachaponInfo(contractGachaId)
      const res: any = await getTransactions(_getGachaponInfo, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const getFromRequestIdList = (gachaId, _requestIdList) => {
  return new Promise(async function (resolve, reject) {
    try {
      const _getGachaponItemsListFromRequestIdList = contractsGachaponService
        .methods
        .getGachaponItemsListFromRequestIdList(gachaId, _requestIdList)
      const res: any = await getTransactions(_getGachaponItemsListFromRequestIdList, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  });
};

const getGachaponItems = (gachaId, itemSetId) => {
  return new Promise(async function (resolve, reject) {
    try {
      const _getGachaponItems = contractsGachaponService
        .methods
        .getGachaponItems(gachaId, itemSetId)
      const res: any = await getTransactions(_getGachaponItems, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  });
};

const getGachaponItemsList = (gachaId, itemSetIdList) => {
  return new Promise(async function (resolve, reject) {
    try {
      const _getGachaponItemsList = contractsGachaponService
        .methods
        .getGachaponItemsList(gachaId, itemSetIdList)
      const res: any = await getTransactions(_getGachaponItemsList, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  });
};

const getGachaponFees = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getGachaponFees = contractsGachaponService
        .methods
        .gachaponFees()
      const res: any = await getTransactions(_getGachaponFees, process.env.GACHAPON_ADDRESS)
      const fromWei = Web3.utils.fromWei(res)
      resolve(+fromWei)
    } catch (err) {
      reject(err)
    }
  })
}

const setGachaponFees = (
  fee: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fees = Web3.utils.toWei(fee.toString(), 'ether')
      const _setGachaponFees = contractsGachaponService
        .methods
        .setGachaponFees(fees)
      const res: any = await sendTransaction(_setGachaponFees, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getPriceFeesPercentage = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getPriceFeesPercentage = contractsGachaponService
        .methods
        .priceFeesPercentage()
      const res: any = await getTransactions(_getPriceFeesPercentage, process.env.GACHAPON_ADDRESS)
      const resPercent = res / 100
      resolve(+resPercent)
    } catch (err) {
      reject(err)
    }
  })
}

const setPriceFeesPercentage = (
  fee: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fees = fee * 100
      const _setPriceFeesPercentage = contractsGachaponService
        .methods
        .setPriceFeesPercentage(fees)
      const res: any = await sendTransaction(_setPriceFeesPercentage, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const adminFeesWithdraw = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const _adminFeesWithdraw = contractsGachaponService
        .methods
        .adminFeesWithdraw()
      const res: any = await sendTransaction(_adminFeesWithdraw, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getGachaQuality = (
  _addressItem: string,
  _tokenId: string,
  _address: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _balanceOf = new web3.eth.Contract(
        abiNFT1155Service.abi as AbiItem[],
        _addressItem
      )
        .methods
        .balanceOf(_address, _tokenId)
      const res: any = await getTransactions(_balanceOf, _addressItem)
      resolve(+res)
    } catch (err) {
      resolve(err)
    }
  })
}

const setTokenInfo = (
  tokenAddress: string,
  fee: number,
  gachaponFees: number,
  minPrice: string,
  isTokenSupported: boolean
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const twoPrecisionFees = fee * 100
      const minPriceInWei = Web3.utils.toWei(minPrice, 'ether')
      const _setPriceFeesPercentage = contractsGachaponService
        .methods
        .setTokenInfo(tokenAddress, twoPrecisionFees, gachaponFees, minPriceInWei, isTokenSupported)
      const res: any = await sendTransaction(_setPriceFeesPercentage, process.env.GACHAPON_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  getGachaCreated,
  getGachaRequestId,
  getClaimItems,
  removeGachaItem,
  setCreationFees,
  getCreationFees,
  setItemFees,
  getItemFees,
  getFromRequestIdList,
  getGachaponItems,
  getGachaponItemsList,
  getGachaponFees,
  setGachaponFees,
  getPriceFeesPercentage,
  setPriceFeesPercentage,
  getGachaponInfo,
  adminFeesWithdraw,
  getGachaQuality,
  setTokenInfo
}
