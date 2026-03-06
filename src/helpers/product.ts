import projectModel from "../models/project"
import ProductModel from "../models/product"
import pageSpeedInsightModel from "../models/pageSpeedInsight"
import { CATEGORYS_GROUPS } from "../consts/analysis"

import {
  ranking
} from "../helpers/analysis"
import {
  SOCIALTYPE
} from "../consts/project"
import {
  PASS_THRESHOLD,
  RATINGS
} from "../consts/product"
import {
  TOTAL_STEP
} from "../consts/analysis"
import {
  loggerErrorService,
} from '../middlewares/log'
const FIXEDPOINT = 2

const isValidUrl = async (urlString) => {
  let urlPattern = new RegExp('^(https?:\\/\\/)?'+ // validate protocol
  '((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.)+[a-z]{2,}|'+ // validate domain name
  '((\\d{1,3}\\.){3}\\d{1,3}))'+ // validate OR ip (v4) address
  '(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*','i'); // validate fragment locator
  return !!urlPattern.test(urlString);
}
const showAsPassed = async (audit) => {
  switch (audit.scoreDisplayMode) {
    case 'manual':
    case 'notApplicable':
      return true;
    case 'error':
    case 'informative':
      return false;
    case 'numeric':
    case 'binary':
    default:
      return Number(audit.score) >= PASS_THRESHOLD;
  }
}
const getWastedMs = (audit) => {
  if (audit.details && audit.details.type === 'opportunity') {
    const details = audit.details;
    if (typeof details.overallSavingsMs !== 'number') {
      return 0
    }
    return details.overallSavingsMs;
  } else {
    return 0;
  }
}
const classifyPerformanceAudit = async (group, audit) => {
  if (group){
    return null
  };
  if (audit.details && audit.details.type === 'opportunity') {
    return 'load-opportunity';
  }
  return 'diagnostic';
}
const summaryProjectProduct = async () => {
  try {
    const agendaEnv = process.env.AGENDA || null

    if (agendaEnv == "1") {
      const allProject = await projectModel.find({
        active: true,
        "contacts.socialType": SOCIALTYPE[2]
      })
      let totalPerformance = 0
      let totalAccessibility = 0
      let totalBestpractices = 0
      let totalSeo = 0
      let totalPwa = 0
      let maxPerformance = 0
      let maxAccessibility = 0
      let maxBestpractices = 0
      let maxSeo = 0
      let maxPwa = 0
      let totalAccount = 0

      for (let index = 0; index < allProject.length; index++) {
        const websiteUrl = allProject[index].contacts.find(contact => contact.socialType == SOCIALTYPE[2])
        if (!websiteUrl) {
          continue
        }
        const validUrl = await isValidUrl(websiteUrl.url)
        if (!validUrl) {
          continue
        }
        const pageSpeedResult = await pageSpeedInsightModel.findOne({ project: allProject[index]._id })
        if (!pageSpeedResult) {
          continue
        }
        // find max for any aspect
        const categories = pageSpeedResult.lighthouseResult.categories
        
        if (categories.performance.score > maxPerformance) { maxPerformance = categories.performance.score }
        if (categories.accessibility.score > maxAccessibility) { maxAccessibility = categories.accessibility.score }
        if (categories["best-practices"].score > maxBestpractices) { maxBestpractices = categories["best-practices"].score }
        if (categories.seo.score > maxSeo) { maxSeo = categories.seo.score }
        if (categories.pwa.score > maxPwa) { maxPwa = categories.pwa.score }

        totalPerformance += categories.performance.score
        totalAccessibility += categories.accessibility.score
        totalBestpractices += categories["best-practices"].score
        totalSeo += categories.seo.score
        totalPwa += categories.pwa.score
        totalAccount += 1
      }

      const avgPerformance = totalPerformance / totalAccount
      const avgAccessibility = totalAccessibility / totalAccount
      const avgBestpractices = totalBestpractices / totalAccount
      const avgSeo = totalSeo / totalAccount
      const avgPwa = totalPwa / totalAccount

      const performancePoints = await ranking(avgPerformance, maxPerformance, TOTAL_STEP)
      const accessibilityPoints = await ranking(avgAccessibility, maxAccessibility, TOTAL_STEP)
      const bestpracticesPoints = await ranking(avgBestpractices, maxBestpractices, TOTAL_STEP)
      const seoPoints = await ranking(avgSeo, maxSeo, TOTAL_STEP)
      const pwaPoints = await ranking(avgPwa, maxPwa, TOTAL_STEP)

      const newProduct: any = new ProductModel({
        avgPerformance: (totalPerformance / totalAccount).toFixed(FIXEDPOINT),
        avgAccessibility: (totalAccessibility / totalAccount).toFixed(FIXEDPOINT),
        avgBestpractices: (totalBestpractices / totalAccount).toFixed(FIXEDPOINT),
        avgSeo: (totalSeo / totalAccount).toFixed(FIXEDPOINT),
        avgPwa: (totalPwa / totalAccount).toFixed(FIXEDPOINT),
        maxPerformance,
        maxAccessibility,
        maxBestpractices,
        maxSeo,
        maxPwa,
        performancePoints,
        accessibilityPoints,
        bestpracticesPoints,
        seoPoints,
        pwaPoints,
        totalAccount,
      })
      await newProduct.save()
    }

    return true
  }
  catch (error: any) {
    loggerErrorService(
      "cal Error:" + (error.message ? error.message : error), 'Marketing Summary'
    )
    return false
  }
}
const auditHasWarning = async (audit) => {
  return Boolean(audit.warnings?.length);
}
const getClumpIdForAuditRef = async (auditRef) => {
  const scoreDisplayMode = auditRef.scoreDisplayMode;
  if (scoreDisplayMode === 'manual' || scoreDisplayMode === 'notApplicable') {
    return scoreDisplayMode;
  }

  if (await showAsPassed(auditRef)) {
    if (await auditHasWarning(auditRef)) {
      return 'warning';
    } else {
      return 'passed';
    }
  } else {
    return 'failed';
  }
}

const auditCategory = async (audits, auditRefs) => {
  let auditCate = {
    passed: [],
    notApplicable: [],
    failed: [],
    manual: []
  }
  try {
    for (let i = 0; i < auditRefs.length; i++) {
      const audit = audits[auditRefs[i].id]
      const category = await getClumpIdForAuditRef(audit)
      const label = await calculateRating(audit.score, audit.scoreDisplayMode)
      auditCate[category].push({...audit, weight: auditRefs[i].weight, group: auditRefs[i].group, label})
    }

    auditCate.passed.sort((a, b) => {
      return b.weight - a.weight;
    });
    auditCate.notApplicable.sort((a, b) => {
      return b.weight - a.weight;
    });
    auditCate.failed.sort((a, b) => {
      return b.weight - a.weight;
    });
    auditCate.manual.sort((a, b) => {
      return b.weight - a.weight;
    });

    if(auditCate.failed.length > 0){

      let uniqueGroup = {}
      let groupNameAndDescription = []
      for (let i = 0; i < auditCate.failed.length; i++) {
        const groupName = CATEGORYS_GROUPS[auditCate.failed[i].group].title
        const description = CATEGORYS_GROUPS[auditCate.failed[i].group].description
        groupNameAndDescription.push({groupName, description})
        if (uniqueGroup[groupName]) {
          uniqueGroup[groupName].push(auditCate.failed[i])
        } else {
          uniqueGroup[groupName] = [auditCate.failed[i]]
        }
      }

      if(Object.keys(uniqueGroup).length > 0){
        let failedGroup = []
        for (const key in uniqueGroup) {
          if (uniqueGroup.hasOwnProperty(key)) {
            let description = ""
            let findGroup = groupNameAndDescription.find(group=>group.groupName == key)
            if(findGroup){
              description = findGroup.description
            }
            failedGroup.push({title: key, data:uniqueGroup[key], description})
          }
        }
        auditCate.failed = failedGroup
      }
    }
    return auditCate
  } catch {
    return auditCate
  }
}
const calculateRating = async (score, scoreDisplayMode) => {
  // Handle edge cases first, manual and not applicable receive 'pass', errored audits receive 'error'
  if (scoreDisplayMode === 'manual' || scoreDisplayMode === 'notApplicable') {
    return RATINGS.PASS.label;
  } else if (scoreDisplayMode === 'error') {
    return RATINGS.ERROR.label;
  } else if (score === null) {
    return RATINGS.FAIL.label;
  }

  // At this point, we're rating a standard binary/numeric audit
  let rating = RATINGS.FAIL.label;
  if (score >= RATINGS.PASS.minScore) {
    rating = RATINGS.PASS.label;
  } else if (score >= RATINGS.AVERAGE.minScore) {
    rating = RATINGS.AVERAGE.label;
  }
  return rating;
}

export {
  summaryProjectProduct,
  classifyPerformanceAudit,
  showAsPassed,
  getWastedMs,
  getClumpIdForAuditRef,
  auditCategory,
  isValidUrl,
  calculateRating
}