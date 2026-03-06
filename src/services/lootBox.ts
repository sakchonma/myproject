import LootBoxModel from "../models/lootBox"
import LootBoxItemModel from "../models/lootBoxItem"
import OpenApiKeyModel from "../models/openApiKey"
import FeatureModel from "../models/feature"
import { SC_STATUS, MIN_PROBABILITY } from "../consts/lootBox"
import { FEATURE } from "../consts/feature"
import { ICreateUPOLootBox } from "../types/lootBox"
import { canCreateBox, createBox } from "../helpers/contract/lootBox"
import { checkDuplicateItem } from "../helpers/lootBox"

const createLootBox = async (data: ICreateUPOLootBox) => {
  try {

    const foundFeature = await FeatureModel.findOne({
      name: FEATURE[3]
    }).select({ _id: 1 }).lean()

    if (!foundFeature) {
      throw `This feature doesn't support.`
    }

    const foundKey = await OpenApiKeyModel.findOne({
      profile: data.userId,
      feature: foundFeature._id
    }).select({ _id: 1, expired: 1 }).lean()

    if (!foundKey) {
      throw `The key you entered is not valid. Please verify it and attempt again.`
    }
    if (foundKey.expired && foundKey.expired < new Date()) {
      throw `This key is inactive due to expiration.`
    }

    let totalProbability = 0
    let toSmartContract = []

    const isDuplicateItem = await checkDuplicateItem(data.item)
    if (isDuplicateItem) {
      throw `Duplicate item names in your list`
    }

    for (let i = 0; i < data.item.length; i++) {
      const probability = parseFloat(data.item[i].probability)
      if (probability < MIN_PROBABILITY) {
        throw `The items' probabilities must be greater than ${MIN_PROBABILITY}.`
      }
      if (i > 0 && probability < parseFloat(data.item[i - 1].probability)) {
        throw `The items' probabilities must be in ascending order.`
      }
      totalProbability += probability
      toSmartContract.push({ itemName: data.item[i].name, probability: probability * 100000000 })
    }

    if (totalProbability !== 100) {
      throw `Please allocate the probability such that their sum equals 100.`
    }


    const canCreate = await canCreateBox(data.address, toSmartContract)
    if (!canCreate) {
      throw `Please make a deposit to increase your balance.`
    }

    const isSuccessCreate: any = await createBox(toSmartContract)

    if (isSuccessCreate) {
      if (isSuccessCreate.status !== true) {
        const regex = new RegExp(/(^Returned error: execution reverted: \[.*] )/g)
        const message = isSuccessCreate.message.replace(regex, "")
        throw message
      }
    } else {
      throw `Smart contract ERROR!`
    }

    const dateTime = new Date().getTime()
    const newLootBox = new LootBoxModel({
      name: data.name,
      profile: data.userId,
      description: data.description,
      image: data.image,
      boxId: null,
      txHash: isSuccessCreate.transactionHash,
      scStatus: SC_STATUS[1],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newLootBox.save()

    for (let i = 0; i < data.item.length; i++) {
      const newLootBoxItem = new LootBoxItemModel({
        lootBox: newLootBox._id,
        name: data.item[i].name,
        description: data.item[i].description,
        image: data.item[i].image,
        owner: data.userId,
        type: data.item[i].type,
        probability: data.item[i].probability,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newLootBoxItem.save()
    }

    return {
      data: {
        "message": "The complexity of this smart contract demands thorough evaluation, which may take a moment to complete."
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createLootBox
}