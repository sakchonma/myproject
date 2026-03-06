import {
  listTransactionToken as listTransactionTokenService,
} from "../../services/transactionToken"
import {
  ownerMarketingAnalysis as ownerMarketingAnalysisService,
  ownerHeatmapAnalysis as ownerHeatmapAnalysisService,
  ownerScoreSystem as ownerScoreSystemService,
  ownerOfficialAnalysis as ownerOfficialAnalysisService,
  ownerProductAnalysis as ownerProductAnalysisService,
  ownerPerformanceAnalysis as ownerProductPerformanceAnalysisService,
  ownerAccessAnalysis as ownerProductAccessAnalysisService,
  ownerBestPracticesAnalysis as ownerProductBestPracticesAnalysisService,
  ownerSeoAnalysis as ownerProductSeoAnalysisService,
  ownerProductHeaderAnalysis as ownerProductHeaderAnalysisService,
  ownerVoting as ownerVotingAnalysisService,
  ownerProjectRanking as ownerProjectRankingAnalysisService
} from "../../services/analysis"
import {
  listHolderWhales as listHolderWhalesService,
} from "../../services/tokenHolder"
import PackagePurchase from "../../models/packagePurchase";
import Profile from "../../models/profile";
import mongoose from "mongoose"
import { checkPackageCanBeDone } from "../../helpers/package";
import { DecryptedApiKey } from "../../helpers/openapi"

const ObjectId = mongoose.Types.ObjectId

const listTransactionToken = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    const result = await listTransactionTokenService({ projectId: packagePurchaseInfo.project, day: data.day })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerMarketingAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerMarketingAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerHeatmapAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerHeatmapAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerScoreSystem = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerScoreSystemService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerOfficialAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerOfficialAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerListHolderAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    const result = await listHolderWhalesService({ projectId: packagePurchaseInfo.project })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerProductAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductPerformanceAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerProductPerformanceAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductAccessAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerProductAccessAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductBestPracticesAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerProductBestPracticesAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductSeoAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerProductSeoAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProductHeaderAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerProductHeaderAnalysisService({ projectId: packagePurchaseInfo.project, address: profileInfo.address })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerVotingAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerVotingAnalysisService({
      projectId: packagePurchaseInfo.project,
      address: profileInfo.address,
      page: +data.page,
      sort: data.sort,
      limit: +data.limit,
      type: data.type
    })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const ownerProjectRankingAnalysis = async (data: any) => {
  try {
    // Check apiKey
    if (!data.apiKey) {
      throw `apiKey is required`
    }
    // Check projectId
    if (!data.projectId) {
      throw `projectId is required`
    }

    // Decrypted hash key
    const strDecrypted = await DecryptedApiKey(data.apiKey.toString())
    if (!ObjectId.isValid(strDecrypted.toString())) {
      throw `apiKey invalid`
    }
    if (!ObjectId.isValid(data.projectId.toString())) {
      throw `projectId invalid`
    }

    // Find PackagePurchase Information
    const packagePurchaseInfo = await PackagePurchase.findOne({ profile: ObjectId(strDecrypted), project: ObjectId(data.projectId.toString()) })
    if (!packagePurchaseInfo) {
      throw `apiKey invalid`
    }

    // Check Permission
    const statusPackageCanBeDone: any = await checkPackageCanBeDone(packagePurchaseInfo.project)
    if (statusPackageCanBeDone.isOpenApi == false) {
      throw `You don't have permission`
    }

    // Find Profile Information
    const profileInfo = await Profile.findById({ _id: packagePurchaseInfo.profile })

    const result = await ownerProjectRankingAnalysisService({
      address: profileInfo.address,
      reportDate: +data.reportDate,
      page: +data.page,
      limit: +data.limit,
      sort: data.sort,
    })
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  listTransactionToken,
  ownerMarketingAnalysis,
  ownerHeatmapAnalysis,
  ownerScoreSystem,
  ownerOfficialAnalysis,
  ownerListHolderAnalysis,
  ownerProductAnalysis,
  ownerProductPerformanceAnalysis,
  ownerProductAccessAnalysis,
  ownerProductBestPracticesAnalysis,
  ownerProductSeoAnalysis,
  ownerProductHeaderAnalysis,
  ownerVotingAnalysis,
  ownerProjectRankingAnalysis
}