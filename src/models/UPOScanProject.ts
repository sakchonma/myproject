import mongoose from "mongoose"
require('./UPOScanFundraises'); // Ensure the model is registered first
require('./UPOScanUnlocks'); // Ensure the model is registered first
const { Schema } = mongoose

const UPOScanProjectSchema = new Schema({
  slug: {
    type: String,
  },
  name: {
    type: String,
  },
  logo: {
    type: String,
  },
  shortDescription: {
    type: String,
  },
  links: [{
    name: {
      type: String,
    },
    slug: {
      type: String,
    },
    link: {
      type: String,
    },
  }],
  contracts: [{
    blockchain: {
      name: {
        type: String,
      },
      slug: {
        type: String,
      },
      logo: {
        type: String,
      },
    },
    contract: {
      type: String,
    },
  }],
  ticker: {
    type: String,
  },
  current_price: {
    type: String,
  },
  public_price: {
    type: String,
  },
  private_price: {
    type: String,
  },
  ath_price: {
    type: String,
  },
  atl_price: {
    type: String,
  },
  public_roi: {
    trend: {
      type: String,
    },
    display: {
      type: String,
    },
  },
  private_roi: {
    trend: {
      type: String,
    },
    display: {
      type: String,
    },
  },
  change_from_atl: {
    trend: {
      type: String,
    },
    display: {
      type: String,
    },
  },
  change_from_ath: {
    trend: {
      type: String,
    },
    display: {
      type: String,
    },
  },
  public_ath_roi: {
    type: String,
  },
  private_ath_roi: {
    type: String,
  },
  // twitter_score: {
  //   type: Number,
  //   default: 0
  // },
  public_raise: {
    type: String,
  },
  private_raise: {
    type: String,
  },
  total_raise: {
    type: String,
  },
  private_announce_date: {
    type: Date,
    default: Date.now
  },
  listing_date: {
    type: Date,
    default: Date.now
  },
  market_cap: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  reported_market_cap: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  initial_market_cap: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  fdmc: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  initial_fdmc: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  volume_24h: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  volume_change_24h: {
    trend: {
      type: String,
    },
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  blockchains: [{
    name: {
      type: String,
    },
  }],
  tags: [{
    name: {
      type: String,
    },
    slug: {
      type: String,
    },
  }],
  current_circulation: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  initial_circulation: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  total_circulation: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  },
  reported_circulation: {
    type: String,
  },
  percent_circulating: {
    type: String,
  },
  // network: {
  //   score: {
  //     score: {
  //       type: Number,
  //     },
  //     sentence: {
  //       type: String,
  //     },
  //     coefficient: {
  //       type: Number,
  //     },
  //   },
  //   list: [{
  //     name: {
  //       type: String,
  //     },
  //     logo: {
  //       type: String,
  //     },
  //     followers: {
  //       type: Number,
  //     },
  //     twitter_username: {
  //       type: String,
  //     },
  //     twitter_score: {
  //       type: Number,
  //     },
  //   }]
  // },
  next_unlock: {
    type: Date,
    default: Date.now
  },
  ido_date: {
    type: Date,
    default: Date.now
  },
  price_range: [{
    period: {
      type: String,
    },
    price_change: {
      trend: {
        type: String,
      },
      display: {
        type: String,
      },
      value: {
        type: Number,
      },
    },
    low: {
      type: String,
    },
    bounce: {
      trend: {
        type: String,
      },
      display: {
        type: String,
      },
    },
    high: {
      type: String,
    },
    dip: {
      trend: {
        type: String,
      },
      display: {
        type: String,
      },
    },
    volatility: {
      type: String,
    },
  }],
  security_score: {
    score: {
      type: String,
    },
    rank: {
      type: String,
    },
    tier: {
      type: String,
    },
  },
  radar_score: [{
    key: {
      type: String,
    },
    display: {
      type: String,
    },
    value: {
      type: Number,
    },
  }],
  public_sale: [{
    start_date: {
      type: Date,
    },
    ido_date: {
      type: Date,
    },
    hard_cap: {
      type: Number,
    },
    launchpad: {
      name: {
        type: String,
      },
      slug: {
        type: String,
      },
      logo: {
        type: String,
      },
      average_roi: {
        percent: {
          type: Number,
        },
        x: {
          type: Number,
        },
      },
      project_count: {
        type: Number,
      },
    }
  }],
  moonsheet_data: [{
    key: {
      type: String,
    },
    price: {
      type: String,
    },
    market_cap: {
      type: Number,
    },
    market_cap_str: {
      type: String,
    },
  }],
  vesting: [{
    stage: {
      stage: {
        type: String,
      },
      order: {
        type: Number,
      },
      color: {
        type: String,
      },
    },
    price: {
      type: Number,
    },
    tokens: {
      type: Number,
    },
    token_percent: {
      type: Number,
    },
    round_raise: {
      type: String,
    },
    valuation: {
      type: String,
    },
    vesting: {
      type: String,
    },
  }],
  chain_tvls: [{
    blockchain: {
      type: String,
    },
    tvl: {
      display: {
        type: String,
      },
      value: {
        type: Number,
      },
    }
  }],
  total_tvl: {
    display: {
      type: String,
    },
    value: {
      type: Number,
    },

  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

UPOScanProjectSchema.virtual('fundraisData', {
  ref: 'UPOScanFundraises',
  localField: '_id',
  foreignField: 'project'
});

UPOScanProjectSchema.virtual('unlockData', {
  ref: 'UPOScanUnlocks',
  localField: '_id',
  foreignField: 'project'
});

const UPOScanProject = mongoose.model('UPOScanProject', UPOScanProjectSchema)
export default UPOScanProject