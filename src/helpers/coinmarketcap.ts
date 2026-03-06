import axios from "axios"
import ProjectTempModel from "../models/projectTemp"
import ProfileModel from "../models/profile"
import ProfileVerifyCodeModel from "../models/profileVerifyCode"
import {
  randomString
} from "../helpers/random"
import ChainModel from "../models/chain"
import { getPriceFromRadisBTC } from "./exchange"
import {
  STATUSAPPROVE,
  STATUSPROJECT,
  POSITIONTYPE,
  TAGS
} from "../consts/project"

export const getCoinPlaytoEarn = async (start = 1, limit = 1000) => {
  const params: any = {
    CMC_PRO_API_KEY: process.env.COIN_MARKET_CAP_KEY,
    id: "60fb6ba4ee872d7cfdd7556d", //play to earn category
    start,
    limit
  }
  const url: string =
    `https://pro-api.coinmarketcap.com/v1/cryptocurrency/category`
  return await axios
    .get(url, { params })
    .then(async (res: any) => {
      let coins = []
      let id = ""
      for (let i = 0; i < res.data.data.coins.length; i++) {
        id = i == 0 ? res.data.data.coins[i].id : id + "," + res.data.data.coins[i].id
        let onChain = res.data.data.coins[i].platform ? res.data.data.coins[i].platform.slug : null
        let onChainId = null

        if (onChain) {
          if (onChain == "bnb") {
            onChain = "BSC"
          }
          const foundChain = await ChainModel.findOne({
            name: { $regex: new RegExp(`^${onChain}$`), $options: 'i' }
          }).select({
            name: 1
          }).lean()
          if (foundChain) {
            onChainId = foundChain._id
            onChain = foundChain.name
          }
        }
        coins.push({
          idCoinmarketcap: res.data.data.coins[i].id,
          supply: res.data.data.coins[i].circulating_supply,
          maxSupply: res.data.data.coins[i].max_supply,
          totalSupply: res.data.data.coins[i].total_supply,
          onChain: onChain,
          onChainId: onChainId,
          tags: [
            "PlayToEarn",
          ],
          profile: null,
          name: res.data.data.coins[i].name,
          nameToken: res.data.data.coins[i].symbol,
          addressToken: res.data.data.coins[i].platform ? res.data.data.coins[i].platform.token_address : null,
          description: null,
          icon: "https://s2.coinmarketcap.com/static/img/coins/64x64/" + res.data.data.coins[i].id + ".png",
          contacts: [],
          exchange: [],
          active: true,
          change24: res.data.data.coins[i].quote.USD.volume_change_24h,
          change24Percent: res.data.data.coins[i].quote.USD.percent_change_24h,
          marketCap: res.data.data.coins[i].quote.USD.market_cap,
          price: res.data.data.coins[i].quote.USD.price,
          volValue: res.data.data.coins[i].quote.USD.volume_24h
        })
      }
      await getCoinDetail(id, coins)

      return coins
    })
    .catch((err) => {
      return []
    })
}

export const getCoinByCategoryId = async (start = 1, limit = 1000, id = null) => {
  const params: any = {
    CMC_PRO_API_KEY: process.env.COIN_MARKET_CAP_KEY,
    id: id,
    start,
    limit
  }
  const url: string =
    `https://pro-api.coinmarketcap.com/v1/cryptocurrency/category`
  return await axios
    .get(url, { params })
    .then(async (res: any) => {
      let coins = []
      let id = ""
      for (let i = 0; i < res.data.data.coins.length; i++) {
        id = i == 0 ? res.data.data.coins[i].id : id + "," + res.data.data.coins[i].id
        let onChain = res.data.data.coins[i].platform ? res.data.data.coins[i].platform.slug : null
        let onChainId = null

        if (onChain) {
          if (onChain == "bnb") {
            onChain = "BSC"
          }
          const foundChain = await ChainModel.findOne({
            name: { $regex: new RegExp(`^${onChain}$`), $options: 'i' }
          }).select({
            name: 1
          }).lean()
          if (foundChain) {
            onChainId = foundChain._id
            onChain = foundChain.name
          }
        }
        coins.push({
          idCoinmarketcap: res.data.data.coins[i].id,
          supply: res.data.data.coins[i].circulating_supply,
          maxSupply: res.data.data.coins[i].max_supply,
          totalSupply: res.data.data.coins[i].total_supply,
          onChain: onChain,
          onChainId: onChainId,
          tags: [],
          profile: null,
          name: res.data.data.coins[i].name,
          nameToken: res.data.data.coins[i].symbol,
          addressToken: res.data.data.coins[i].platform ? res.data.data.coins[i].platform.token_address : null,
          description: null,
          icon: "https://s2.coinmarketcap.com/static/img/coins/64x64/" + res.data.data.coins[i].id + ".png",
          contacts: [],
          exchange: [],
          active: true,
          change24: res.data.data.coins[i].quote.USD.volume_change_24h,
          change24Percent: res.data.data.coins[i].quote.USD.percent_change_24h,
          marketCap: res.data.data.coins[i].quote.USD.market_cap,
          price: res.data.data.coins[i].quote.USD.price,
          volValue: res.data.data.coins[i].quote.USD.volume_24h
        })
      }
      await getCoinDetail(id, coins)

      return coins
    })
    .catch((err) => {
      console.log(err)
      return []
    })
}

export const getCoinDetail = async (id, coins) => {

  const params = {
    CMC_PRO_API_KEY: process.env.COIN_MARKET_CAP_KEY,
    id: id
  }
  const url: string =
    `https://pro-api.coinmarketcap.com/v2/cryptocurrency/info`
  return await axios
    .get(url, { params })
    .then(async (res: any) => {
      for (let i = 0; i < coins.length; i++) {
        const info = res.data.data[coins[i].idCoinmarketcap]
        let tags = []
        if (info.tags.includes("play-to-earn")) {
          tags.push(TAGS[0])
        }
        if (info.tags.includes("metaverse")) {
          tags.push(TAGS[1])
        }
        coins[i].tags = tags
        coins[i].otherPlatform = info.contract_address
        coins[i].startDate = info.date_launched
        coins[i].description = info.description
        coins[i].contacts = info.urls ? [{
          socialType: "Twitter",
          url: info.urls.twitter[0]
        },
        {
          socialType: "Telegram",
          url: await getDiscord(info.urls.chat)
        },
        {
          socialType: "Discord",
          url: await getTelegram(info.urls.chat)
        },
        {
          socialType: "WebSite",
          url: info.urls.website[0]
        }] : []

        coins[i].contacts = coins[i].contacts.filter(contact => contact.url != undefined)
      }

      return coins
    })
    .catch((err) => {
      return []
    })
}
export const getDiscord = (chatUrl) => {
  const foundDiscord = chatUrl.find(chat => chat.includes("t.me"))
  return foundDiscord
}
export const getTelegram = (chatUrl) => {
  const foundDiscord = chatUrl.find(chat => chat.includes("discord"))
  return foundDiscord
}

export const fetchProjectPlayToEarn = async (userId) => {
  try {
    const listProject = await getCoinPlaytoEarn()
    const insertBulk = ProjectTempModel.collection.initializeUnorderedBulkOp()

    const foundAdmin = await ProfileModel.findOne({ _id: userId }).lean()
    const codeVerifile = randomString(6)
    const dateTime = new Date().getTime()
    const newVerify: any = new ProfileVerifyCodeModel({
      address: foundAdmin.address,
      email: foundAdmin.email,
      code: codeVerifile,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newVerify.save()

    for (let i = 0; i < listProject.length; i++) {
      const project = listProject[i]
      insertBulk.find({
        addressToken: project.addressToken
      })
        .upsert()
        .updateOne(
          {
            $setOnInsert: {
              profile: userId,
              project: null,
              name: (project.name).toUpperCase(),
              nameToken: (project.nameToken).toUpperCase(),
              position: POSITIONTYPE[0],
              verifyOwnerProject: "https://kingdomofservices-test.s3.eu-central-1.amazonaws.com/KYC/KYC/973af36a2843d4706bb112b89443177e.KYC.png",
              verifyCodeOwnerProject: newVerify._id,
              whitePaper: null,
              onePager: null,
              tokenomics: null,
              addressToken: project.addressToken,
              description: project.description,
              supply: project.supply,
              maxSupply: project.maxSupply,
              totalSupply: project.totalSupply,
              exchange: project.exchange,
              icon: project.icon,
              onChain: project.onChain,
              onChainId: project.onChainId,
              tags: project.tags,
              contacts: project.contacts,
              startDate: project.startDate,
              statusApprove: STATUSAPPROVE[0],
              headerImg: null,
              thumbnail: null,
              statusProject: STATUSPROJECT[3],
              isFreeToPlay: false,
              updatedAt: new Date(),
              createdAt: new Date(),
              idCoinmarketcap: project.idCoinmarketcap,
              otherPlatform: project.otherPlatform
            },
          }
        );
    }
    if (insertBulk.length > 0) {
      await insertBulk.execute()
    }
    return {
      data: {
        success: true
      }
    }
  } catch (error) {
    throw error
  }
}
export const fetchProjectByCategoryId = async (userId, categoryId) => {
  try {
    const listProject = await getCoinByCategoryId(1, 1000, categoryId)
    const insertBulk = ProjectTempModel.collection.initializeUnorderedBulkOp()

    const foundAdmin = await ProfileModel.findOne({ _id: userId }).lean()
    const codeVerifile = randomString(6)
    const dateTime = new Date().getTime()
    const newVerify: any = new ProfileVerifyCodeModel({
      address: foundAdmin.address,
      email: foundAdmin.email,
      code: codeVerifile,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newVerify.save()

    for (let i = 0; i < listProject.length; i++) {
      const project = listProject[i]
      insertBulk.find({
        addressToken: project.addressToken,
        nameToken: (project.nameToken).toUpperCase()
      })
        .upsert()
        .updateOne(
          {
            $addToSet: {
              "tags": {
                $each: project.tags
              }
            },
            $setOnInsert: {
              profile: userId,
              project: null,
              name: (project.name).toUpperCase(),
              nameToken: (project.nameToken).toUpperCase(),
              position: POSITIONTYPE[0],
              verifyOwnerProject: "https://kingdomofservices-test.s3.eu-central-1.amazonaws.com/KYC/KYC/973af36a2843d4706bb112b89443177e.KYC.png",
              verifyCodeOwnerProject: newVerify._id,
              whitePaper: null,
              onePager: null,
              tokenomics: null,
              addressToken: project.addressToken,
              description: project.description,
              supply: project.supply,
              maxSupply: project.maxSupply,
              totalSupply: project.totalSupply,
              exchange: project.exchange,
              icon: project.icon,
              onChain: project.onChain,
              onChainId: project.onChainId,
              contacts: project.contacts,
              startDate: project.startDate,
              statusApprove: STATUSAPPROVE[0],
              headerImg: null,
              thumbnail: null,
              statusProject: STATUSPROJECT[3],
              isFreeToPlay: false,
              updatedAt: new Date(),
              createdAt: new Date(),
              idCoinmarketcap: project.idCoinmarketcap,
              otherPlatform: project.otherPlatform
            },
          }
        );
    }
    if (insertBulk.length > 0) {
      await insertBulk.execute()
    }
    return {
      data: {
        success: true
      }
    }
  } catch (error) {
    throw error
  }
}
// export const getCoinMarketExchange = async (id) => {

//   const params = {
//     CMC_PRO_API_KEY: process.env.COIN_MARKET_CAP_KEY,
//     id: id
//   }
//   const url: string =
//     `https://pro-api.coinmarketcap.com/v2/cryptocurrency/market-pairs/latest`
//   return await axios
//     .get(url, { params })
//     .then((res: any) => {
//       // for (let i = 0; i < coins.length; i++) {
//       //   const info = res.data.data[coins[i].idCoins]
//       //   coins[i].exchange=
//       // }
//       console.log(res.data.data)
//       // return coins
//     })
//     .catch((err) => {
//       console.log(err)
//       return []
//     })
// }
export const getProjectFromUAT = async () => {
  try {
    const url: string =
      `https://api2.upon.ly/api/projecttemp/coinmarketcap/list`
    return await axios
      .get(url)
      .then(async (res: any) => {
        if (res.status == 200 && res.data.status == true) {
          return res.data.data.listProjectTemp
        } else {
          return []
        }
      })
      .catch((err) => {
        return []
      })
  } catch (error) {
    throw error
  }
}