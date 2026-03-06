import UPOScanProjectModel from "../../models/UPOScanProject"
import UPOScanFundraisesModel from "../../models/UPOScanFundraises"
import UPOScanVestingScheduleModel from "../../models/UPOScanVestingSchedule"
import {
  IRoiList,
  IHeatmapList,
  IProjectList,
} from "../../types/upoScan"
import { prepareQuery } from "../../helpers/query"
import mongoose from "mongoose"
import {
  redisClient,
  promisify
} from "../../helpers/redisClient"
import {
  loggerInfoServiceNoDiscord
} from "../../middlewares/log"
import {paginateAggregateCustom} from "../../lib/paginateAggregateCustom"
const ObjectId = mongoose.Types.ObjectId
function formatProjectData(project) {
  return {
    logo: project.logo,
    slug: project.slug,
    name: project.name,
    ticker: project.ticker,
    total_raise: project.total_raise,
    public_roi: project.public_roi?.display
  };
}
const dailyListProject = async ({ }) => {
  try {
    const now = new Date();
    const last30Days = new Date(now);
    last30Days.setDate(last30Days.getDate() - 30);
    let projects = await UPOScanProjectModel.find({
      listing_date: { $gte: last30Days },
      'public_roi.trend': 'up',
    }, {
      logo: 1,
      slug: 1,
      name: 1,
      ticker: 1,
      total_raise: 1,
      'public_roi.display': 1,
    }).sort({ 'public_roi.display': -1 });

    if (projects.length < 1) {
      projects = await UPOScanProjectModel.find({
        'public_roi.trend': 'up',
      }, {
        logo: 1,
        slug: 1,
        name: 1,
        ticker: 1,
        total_raise: 1,
        'public_roi.display': 1,
      }).sort({ 'public_roi.display': -1 });
    }

    const resultData = (projects.length < 3)
      ? projects.map(formatProjectData)
      : projects.slice(0, 3).map(formatProjectData);

    return {
      status: true,
      data: resultData,
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const gainerListProject = async ({ period }) => {
  try {
    const projects = await UPOScanProjectModel.aggregate([
      {
        $match: {
          "price_range.period": period
        }
      },
      {
        $unwind: "$price_range"
      },
      {
        $match: {
          "price_range.period": period
        }
      },
      {
        $sort: {
          "price_range.price_change.value": -1
        }
      },
      {
        $limit: 5
      },
      {
        $project: {
          logo: 1,
          slug: 1,
          name: 1,
          ticker: 1,
          "price_range.price_change": 1
        }
      }
    ]);
    const formattedData = projects.map((project) => ({
      logo: project.logo,
      slug: project.slug,
      name: project.name,
      ticker: project.ticker,
      price_change: {
        trend: project.price_range.price_change.trend,
        display: project.price_range.price_change.display,
        value: project.price_range.price_change.value
      }
    }));

    return {
      status: true,
      data: formattedData
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const hotListProject = async ({ }) => {
  try {
    const now = new Date();
    const last30Days = new Date(now.setDate(now.getDate() - 30));

    let projects = await UPOScanProjectModel.find({
      logo: { $nin: ['', null] },
      listing_date: { $gte: last30Days }
    })
      .sort({ total_raise: -1 })
      .limit(5)

    if (projects.length < 5) {
      projects = await UPOScanProjectModel.find({
        logo: { $nin: ['', null] },
        })
        .sort({ total_raise: -1 })
        .limit(5)
    }

    const formattedData = projects.map((project) => ({
      logo: project.logo,
      slug: project.slug,
      name: project.name,
      ticker: project.ticker,
      total_raise: project.total_raise
    }))

    return {
      status: true,
      data: formattedData
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const roiListProject = async (data: IRoiList) => {
  try {

    let filter = {};
    let sortField = { 'public_roi.display': -1 };

    if (data.listing_date_month && data.listing_date_year) {
      const startOfMonth = new Date(data.listing_date_year, data.listing_date_month - 1, 1);
      const endOfMonth = new Date(data.listing_date_year, data.listing_date_month, 0);

      filter = {
        listing_date: {
          $gte: startOfMonth,
          $lte: endOfMonth
        }
      };
    }

    const projects = await UPOScanProjectModel.aggregate([
      {
        $match: filter
      },
      {
        $addFields: {
          numericDisplay: {
            $toDouble: {
              $replaceAll: { input: "$public_roi.display", find: "x", replacement: "" }
            }
          }
        }
      },
      {
        $sort: {
          numericDisplay: -1
        }
      },
      { $limit: 12 }
    ])
      // .sort(sortField)
      // .limit(12);


    const formattedData = projects.map((project) => ({
      logo: project.logo,
      slug: project.slug,
      name: project.name,
      ticker: project.ticker,
      roi: {
        trend: project.public_roi?.trend || null,
        display: project.public_roi?.display || null
      },
      current_price: project.current_price || null
    }));

    return {
      status: true,
      data: formattedData
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const heatmapListProject = async (data: IHeatmapList) => {
  try {
    let result: any = []
    const getAsync = promisify(redisClient.get).bind(redisClient)
    const nameRadis = 'HeatMap_list_' + data.listing_date_month + '_' + data.listing_date_year
    const redisHeatmapList = await getAsync(nameRadis)
    if (redisHeatmapList === null) {
      let filter = {};
      if (data.listing_date_month && data.listing_date_year) {
        const startOfMonth = new Date(data.listing_date_year, data.listing_date_month - 1, 1);
        const endOfMonth = new Date(data.listing_date_year, data.listing_date_month, 0);
        filter = {
          listing_date: {
            $gte: startOfMonth,
            $lte: endOfMonth,
          },
        }
        console.log(filter)
      }
      const projects = await UPOScanProjectModel.find(filter, {
        logo: 1,
        slug: 1,
        name: 1,
        ticker: 1,
        public_roi: 1
      }).lean();
      const groups = {
        LT5x: [],
        LT10x: [],
        LT25x: [],
        LT50x: [],
        GTE50x: [],
      };

      projects.forEach((project) => {
        const roiValue = parseFloat(project.public_roi?.display?.replace("x", "")) || 0;

        if (roiValue < 5) {
          groups.LT5x.push(project);
        } else if (roiValue < 10) {
          groups.LT10x.push(project);
        } else if (roiValue < 25) {
          groups.LT25x.push(project);
        } else if (roiValue < 50) {
          groups.LT50x.push(project);
        } else {
          groups.GTE50x.push(project);
        }
      });

      for (const key in groups) {
        groups[key] = groups[key]
          .sort((a, b) => {
            const aValue = parseFloat(a.public_roi?.display?.replace("x", "")) || 0;
            const bValue = parseFloat(b.public_roi?.display?.replace("x", "")) || 0;
            return bValue - aValue;
          })
          .slice(0, 10)
          .map((project) => ({
            logo: project.logo,
            slug: project.slug,
            name: project.name,
            ticker: project.ticker,
            roi: {
              trend: project.public_roi?.trend || null,
              display: project.public_roi?.display || null,
            },
          }));
      }
      result = groups
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync(nameRadis, 120, JSON.stringify(result))
      loggerInfoServiceNoDiscord(
        'SET ' + nameRadis + ' success',
        'RADIS'
      )

    } else {
      console.log('heatmap redis')
      result = JSON.parse(redisHeatmapList)
    }


    return {
      status: true,
      data: result,
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const recentListProject = async ({ }) => {
  try {

    let projects = await UPOScanProjectModel.find({
      price_range: {
        $ne: null
      }
    })
      .sort({ createdAt: -1 })
      .limit(5)

    const formattedData = projects.map((project) => ({
      logo: project.logo,
      slug: project.slug,
      name: project.name,
      ticker: project.ticker,
      total_raise: project.total_raise,
      price_change: project.price_range.find((p) => p.period === "24h").price_change
    }));


    return {
      status: true,
      data: formattedData
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listProject = async (data: IProjectList) => {
  try {
    const filter: any = {}, sortField = {}, query: any = [
      {
        $match: filter
      },
      {
        $lookup: {
          from: "uposcanfundraises",
          localField: "_id",
          foreignField: "project",
          pipeline: [
            { $sort: { announce_date: -1 } }, // Sort at the lookup level to avoid sorting large arrays later
            { $limit: 1 }, // Only get the latest fundraise
            {
              $project: {
                backers: 1,
                lead_backers: 1,
                announce_date: 1,
              }
            }
          ],
          as: "latestFundraise"
        }
      },
      {
        $unwind: {
          path: "$latestFundraise",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $addFields: {
          backers: {
            $slice: [
              { $setUnion: ["$latestFundraise.backers", "$latestFundraise.lead_backers"] },
              3
            ]
          }
        }
      },
      {
        $project: {
          fundraises: 0, // Remove large unnecessary arrays
          "latestFundraise.backers": 0,
          "latestFundraise.lead_backers": 0
        }
      },
      {
        $sort: sortField
      }
    ]

    if (data.search) {
      filter.$or = [
        { name: { $regex: data.search, $options: "i" } },
        { slug: { $regex: data.search, $options: "i" } },
        { ticker: { $regex: data.search, $options: "i" } },
      ];
    }
  
    switch (data.sort) {
      case "date": {
        sortField['listing_date'] = -1;
        break;
      }
      case "gainer": {
        filter["price_range.period"] = "24h";
        sortField["price_range.price_change.value"] = -1;
        break;
      }
      case "recent": {
        sortField['createdAt'] = -1;
        break;
      }
      case "roi": {
        query.splice(query.length - 1, 0, {
          $addFields: {
            public_roi_numeric: {
              $toDouble: {
                $replaceAll: { input: "$public_roi.display", find: "x", replacement: "" }
              }
            }
          }
        })
        sortField['public_roi_numeric'] = -1;
        break;
      }
      default: {
        sortField['listing_date'] = -1;
        break;
      }
    }

    const projects = await paginateAggregateCustom(
      UPOScanProjectModel,
      query,
      { page: data.page, limit: data.limit }
    )
    //   // **1. Filter early to reduce dataset**
    //   {
    //     $match: query
    //   },

    //   // **2. Optimize $lookup by only retrieving needed fields**
    //   {
    //     $lookup: {
    //       from: "uposcanfundraises",
    //       localField: "_id",
    //       foreignField: "project",
    //       pipeline: [
    //         { $sort: { announce_date: -1 } }, // Sort at the lookup level to avoid sorting large arrays later
    //         { $limit: 1 }, // Only get the latest fundraise
    //         {
    //           $project: {
    //             backers: 1,
    //             lead_backers: 1,
    //             announce_date: 1,
    //           }
    //         }
    //       ],
    //       as: "latestFundraise"
    //     }
    //   },

    //   // **3. Flatten `latestFundraise` array (get only one document)**
    //   {
    //     $unwind: {
    //       path: "$latestFundraise",
    //       preserveNullAndEmptyArrays: true
    //     }
    //   },

    //   // **4. Merge backers & keep top 3 based on ROI**
    //   {
    //     $addFields: {
    //       backers: {
    //         $slice: [
    //           { $setUnion: ["$latestFundraise.backers", "$latestFundraise.lead_backers"] },
    //           3
    //         ]
    //       }
    //     }
    //   },

    //   // **5. Projection: Remove unnecessary fields**
    //   {
    //     $project: {
    //       fundraises: 0, // Remove large unnecessary arrays
    //       "latestFundraise.backers": 0,
    //       "latestFundraise.lead_backers": 0
    //     }
    //   },
    //   addFields,
    //   // **6. Optimize sorting**
    //   {
    //     $sort: sortField
    //   },

    //   // **7. Pagination: Apply $skip and $limit efficiently**
    //   {
    //     $skip: skip
    //   },
    //   {
    //     $limit: data.limit
    //   }
    // ]);

    projects.data = projects.data.map((project) => {
      const priceRange = project.price_range || [];
      const priceChange24h = priceRange.find((p) => p.period === "24h")?.price_change;

      return {
        slug: project.slug,
        name: project.name,
        logo: project.logo,
        ticker: project.ticker,
        security_score: project.security_score,
        current_price: project.current_price,
        public_price: project.public_price,
        private_price: project.private_price,
        public_roi: project.public_roi,
        private_roi: project.private_roi,
        price_change_24h: priceChange24h || null,
        market_cap: project.market_cap,
        reported_market_cap: project.reported_market_cap,
        volume_24h: project.volume_24h,
        backers: project.backers,
        public_raise: project.public_raise,
        private_raise: project.private_raise,
        launchpads: project.launchpads,
        platforms: (project.public_sale) ? project.public_sale : null
      };
    });

    return {
      status: true,
      ...projects
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const infoProject = async ({ projectslug }) => {
  try {
    const project = await UPOScanProjectModel.findOne({ slug: projectslug });

    if (!project) {
      return {
        status: false,
        message: "Project not found",
      };
    }

    const responseData = {
      slug: project.slug,
      name: project.name,
      logo: project.logo,
      ticker: project.ticker,
      description: project.shortDescription,
      tag: project.tags.map((tag) => ({
        name: tag.name,
        slug: tag.slug,
      })),
      contracts: project.contracts.map((contract) => ({
        blockchain: {
          name: contract.blockchain.name,
          slug: contract.blockchain.slug,
          logo: contract.blockchain.logo,
        },
        contract: contract.contract,
      })),
      links: project.links.map((link) => ({
        name: link.name,
        slug: link.slug,
        link: link.link,
      })),
    };

    return {
      status: true,
      data: responseData,
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const keyMetricsProject = async ({ projectslug }) => {
  try {
    const project = await UPOScanProjectModel.findOne({ slug: projectslug });

    if (!project) {
      return {
        status: true,
        data: []
      };
    }

    const responseData = {
      public_price: project.public_price || "N/A",
      public_roi: project.public_roi || null,
      private_price: project.private_price
        ? project.private_price
        : "N/A",
      private_roi: project.private_roi || null,
      atl_price: project.atl_price
        ? project.atl_price
        : "N/A",
      change_from_atl: project.change_from_atl || null,
      ath_price: project.ath_price
        ? project.ath_price
        : "N/A",
      change_from_ath: project.change_from_ath || null,
      initial_circulation: project.initial_circulation
        ? project.initial_circulation
        : "N/A",
      total_circulation: project.total_circulation
        ? project.total_circulation
        : "N/A",
    };

    return {
      status: true,
      data: responseData,
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const priceRangeProject = async ({ projectslug }) => {
  try {
    const project = await UPOScanProjectModel.findOne({ slug: projectslug })

    if (!project) {
      return {
        status: true,
        data: []
      }
    }
    const priceHistory = project.price_range.map((periodData) => {
      if (!periodData || !periodData.price_change) return null;

      return {
        period: periodData.period || "unknown",
        price_change: periodData.price_change,
        low: periodData.low ? periodData.low : "N/A",
        bounce: periodData.bounce,
        high: periodData.high
          ? periodData.high
          : "N/A",
        dip: periodData.dip,
        volatility: periodData.volatility
          ? periodData.volatility
          : "0.0",
      };
    });

    const filteredPriceHistory = priceHistory.filter((entry) => entry !== null);

    return {
      status: true,
      data: filteredPriceHistory,
    };

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const tvlProject = async ({ projectslug }) => {
  try {
    const project = await UPOScanProjectModel.findOne({ slug: projectslug }, {
      total_tvl: 1,
      chain_tvls: 1
    }).lean()

    if (!project) {
      return {
        status: true,
        data: []
      }
    }
    // console.log(project)
    return {
      status: true,
      data: {
        total_tvl: project.total_tvl,
        chain_tvls: project.chain_tvls,
      },
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const metricsProject = async ({ projectslug }) => {
  try {

    const project = await UPOScanProjectModel.findOne({ slug: projectslug }, {
      market_cap: 1,
      initial_market_cap: 1,
      fdmc: 1,
      initial_fdmc: 1,
      reported_market_cap: 1,
      initial_circulation: 1,
      total_circulation: 1,
      current_circulation: 1,
      percent_circulating: 1,
      reported_circulation: 1,
      next_unlock: 1,
      volume_24h: 1,
      volume_change_24h: 1
    }).lean()

    if (!project) {
      return {
        status: true,
        data: []
      }
    }
    const marketData = {
      market_cap: project.market_cap,
      initial_market_cap: project.initial_market_cap,
      fdmc: project.fdmc,
      initial_fdmc: project.initial_fdmc,
      reported_market_cap: project.reported_market_cap,
      initial_circulation: project.initial_circulation,
      total_circulation: project.total_circulation,
      current_circulation: project.current_circulation,
      percent_circulating: project.percent_circulating,
      reported_circulation: project.reported_circulation,
      next_unlock: project.next_unlock,
      volume_24h: project.volume_24h,
      volume_change_24h: project.volume_change_24h,
    };

    return {
      status: true,
      data: marketData,
    };

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const vestingScheduleProject = async ({ projectslug }) => {
  try {

    const project = await UPOScanProjectModel.findOne({ slug: projectslug }, {
      _id: 1,
    }).lean()

    if (!project) {
      return {
        status: true,
        data: {}
      }
    }

    const findVestingSchedule = await UPOScanVestingScheduleModel.findOne({ project: project._id }).lean()
    if (findVestingSchedule && Array.isArray(findVestingSchedule.datasets)) {
      const vestingScheduleData = {
        labels: findVestingSchedule.labels,
        datasets: findVestingSchedule.datasets.map(dataset => ({
          label: dataset.label,
          bg_color: dataset.bg_color,
          data: dataset.data,
        })),
      };
      return {
        status: true,
        data: vestingScheduleData
      }
    } else {
      return {
        status: true,
        data: {}
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const vestingProject = async ({ projectslug }: { projectslug: string }) => {
  try {
    const project = await UPOScanProjectModel.findOne(
      { slug: projectslug },
      {
        total_raise: 1,
        total_circulation: 1,
        ticker: 1,
        vesting: 1,
      }
    ).lean();

    if (!project) {
      return {
        status: true,
        data: {},
      };
    }

    // Transform total_raise and total_circulation
    const totalRaiseFormatted = project.total_raise?.replace('$', '') || null;
    const totalCirculationFormatted = project.total_circulation?.value >= 1e9
      ? `${project.total_circulation.value / 1e9}B` : project.total_circulation?.value >= 1e6
        ? `${project.total_circulation.value / 1e6}M` : project.total_circulation?.display || null;

    // Build response
    const formattedData = {
      ...project,
      total_raise: totalRaiseFormatted,
      total_circulation: totalCirculationFormatted,
    };

    return {
      status: true,
      data: formattedData,
    };
  } catch (error: any) {
    throw error.message ? error.message : error
  }
};

const securityProject = async ({ projectslug }: { projectslug: string }) => {
  try {
    const project = await UPOScanProjectModel.findOne(
      { slug: projectslug },
      {
        security_score: 1,
        radar_score: 1,
      }
    ).lean();

    if (!project) {
      return {
        status: false,
        data: {},
      };
    }

    // Format data correctly
    const formattedData = {
      security_score: project.security_score.score,
      rank: project.security_score.rank,
      tier: project.security_score.tier,
      radar: project.radar_score
    };

    return {
      status: true,
      data: formattedData,
    };
  } catch (error: any) {
    return {
      status: false,
      error: error.message || error
    };
  }
};

const publicSalesProject = async ({ projectslug }: { projectslug: string }) => {
  try {
    const project = await UPOScanProjectModel.findOne(
      { slug: projectslug },
      {
        moonsheet_data: 1,
        public_sale: 1,
      }
    ).lean();

    if (!project) {
      return {
        status: false,
        data: {},
      };
    }

    const responseData = {
      public_sale: project.public_sale.map((sale) => ({
        start_date: sale.start_date,
        ido_date: sale.ido_date,
        hard_cap: sale.hard_cap,
        launchpad: {
          slug: sale.launchpad.slug,
          name: sale.launchpad.name,
          logo: sale.launchpad.logo,
          average_roi: {
            percent: sale.launchpad.average_roi.percent,
            x: sale.launchpad.average_roi.x
          },
          project_count: sale.launchpad.project_count
        }
      })),
      moonsheet_data: project.moonsheet_data.map((moonsheet) => ({
        key: moonsheet.key,
        price: moonsheet.price,
        market_cap: moonsheet.market_cap,
        market_cap_str: moonsheet.market_cap_str
      }))
    };

    return {
      status: true,
      data: responseData,
    };
  } catch (error: any) {
    return {
      status: false,
      error: error.message || error
    };
  }
};

const fundraisingProject = async ({ projectslug }: { projectslug: string }) => {
  try {
    const projects = await UPOScanProjectModel.find({ slug: projectslug })
      .populate({
        path: 'fundraisData',
        select: {
          name: 1,
          announce_date: 1,
          raise_amount: 1,
          valuation: 1,
          source: 1,
          backers: {
            name: 1,
            slug: 1,
            logo: 1,
            current_roi: 1,
            investment_count: 1,
          },
          lead_backers: {
            name: 1,
            slug: 1,
            logo: 1,
            current_roi: 1,
            investment_count: 1,
          },
        },
      })
      .lean();

    if (!projects.length || !projects[0].fundraisData.length) {
      return {
        status: false,
        data: [],
      };
    }

    const projectData = projects[0].fundraisData[0];

    const responseData = {
      name: projectData.name,
      announce_date: projectData.announce_date,
      raise_amount: projectData.raise_amount,
      valuation: projectData.valuation,
      source: projectData.source,
      backers: projectData.backers.map((backer) => ({
        name: backer.name,
        slug: backer.slug,
        logo: backer.logo,
        current_roi: {
          ...backer.current_roi[0],
          percent: backer.current_roi[0].percent > 0 ? `+${backer.current_roi[0].percent}` : `${backer.current_roi[0].percent}`,
        },
        investment_count: backer.investment_count,
      })),
      lead_backers: projectData.lead_backers.map((lead_backer) => ({
        name: lead_backer.name,
        slug: lead_backer.slug,
        logo: lead_backer.logo,
        current_roi: {
          ...lead_backer.current_roi[0],
          percent: lead_backer.current_roi[0].percent > 0 ? `+${lead_backer.current_roi[0].percent}` : `${lead_backer.current_roi[0].percent}`,
        },
        investment_count: lead_backer.investment_count,
      })),
    };

    return {
      status: true,
      data: [responseData],
    };
  } catch (error: any) {
    return {
      status: false,
      error: error.message || 'An unexpected error occurred.',
    };
  }
};

const tokenUnlocksProject = async (projectData: {
  slug: string,
  page: number,
  limit: number
}) => {
  try {
    const result:any =  await paginateAggregateCustom(UPOScanProjectModel, [
      {
        $match: {
          slug: projectData.slug
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        $lookup:
          {
            from: "uposcanunlocks",
            localField: "_id",
            foreignField: "project",
            as: "unlockData"
          }
     },
      { $unwind: { path: "$unlockData", "preserveNullAndEmptyArrays": true } },
      {
        $unwind: {
          path: "$unlockData.future"
        }
      },
      {
        $project: {
          _id: 0,
          // unlockData: 1,
          tokenomics_round: "$unlockData.future.tokenomics_round",
          is_daily: "$unlockData.future.is_daily",
          start_date: "$unlockData.future.start_date",
          end_date: "$unlockData.future.end_date",
          days: "$unlockData.future.days",
          percent: "$unlockData.future.percent",
          token_value: "$unlockData.future.token_value",
          tokens: "$unlockData.future.tokens",
        }
      },
    ], { page: projectData.page, limit: projectData.limit})
    return result
  } catch (error) {
    return {
      status: false,
      error: error.message || error
    };
  }
};

const tokenUnlocksPastProject = async (projectData: {
  slug: string,
  page: number,
  limit: number
}) => {
  try {
    const result: any = await paginateAggregateCustom(UPOScanProjectModel, [
      {
        $match: {
          slug: projectData.slug
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        $lookup:
        {
          from: "uposcanunlocks",
          localField: "_id",
          foreignField: "project",
          as: "unlockData"
        }
      },
      { $unwind: { path: "$unlockData", "preserveNullAndEmptyArrays": true } },
      {
        $unwind: {
          path: "$unlockData.past"
        }
      },
      {
        $project: {
          _id: 0,
          // unlockData: 1,
          tokenomics_round: "$unlockData.past.tokenomics_round",
          is_daily: "$unlockData.past.is_daily",
          start_date: "$unlockData.past.start_date",
          end_date: "$unlockData.past.end_date",
          days: "$unlockData.past.days",
          percent: "$unlockData.past.percent",
          token_value: "$unlockData.past.token_value",
          tokens: "$unlockData.past.tokens",
        }
      },
    ], { page: projectData.page, limit: projectData.limit })
    return result
  } catch (error) {
    return {
      status: false,
      error: error.message || error
    };
  }
};

export {
  dailyListProject,
  hotListProject,
  gainerListProject,
  roiListProject,
  heatmapListProject,
  recentListProject,
  listProject,
  infoProject,
  keyMetricsProject,
  priceRangeProject,
  tvlProject,
  metricsProject,
  vestingScheduleProject,
  vestingProject,
  securityProject,
  publicSalesProject,
  fundraisingProject,
  tokenUnlocksProject,
  tokenUnlocksPastProject
}