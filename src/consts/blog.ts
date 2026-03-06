export const STATUSAPPROVE = ["Writing", "Pending", "Reject", "Approve"]
export const SORTLISTTYPE = ["title", "body", "createdAt", "totalLike", "purchasedAt", "likedAt"]
export const SORTCOMMENT = ["createdAt", "like"]
export const STATUSTBLOGS = ["Normal", "Warning", "Danger"]
export const SOCIALTYPE = ["Twitter", "Facebook", "Telegram", "Email", "Line", "Discord"]
export const CREATE_TAG_PER_BLOG = 3

//EVENT_REWARD
export const EVENT_LIKE_REWARD = 10
export const EVENT_COMMENT_REWARD = 7
export const EVENT_SHARE_REWARD = 7
export const EVENT_VIEW_REWARD = 7
export const EVENT_FOLLOW_REWARD = 7

//CONDITION_REWARD

export const CONDITION_LIKE_REWARD = {
  Normal: {
    multiply: 1,
    everyAccess: 100
  },
  Warning: {
    multiply: 0.5,
    everyAccess: 100
  },
  Danger: {
    multiply: 0,
    everyAccess: 100
  },
}

export const CONDITION_COMMENT_REWARD = {
  Normal: {
    multiply: 1,
    everyAccess: 30
  },
  Warning: {
    multiply: 0.5,
    everyAccess: 30
  },
  Danger: {
    multiply: 0,
    everyAccess: 30
  },
}

export const CONDITION_VIEW_REWARD = {
  Normal: {
    multiply: 1,
    everyAccess: 1000
  },
  Warning: {
    multiply: 0.5,
    everyAccess: 1000
  },
  Danger: {
    multiply: 0,
    everyAccess: 1000
  },
}

export const CONDITION_SHARE_REWARD = {
  Normal: {
    multiply: 1,
    everyAccess: 10
  },
  Warning: {
    multiply: 0.5,
    everyAccess: 10
  },
  Danger: {
    multiply: 0,
    everyAccess: 10
  },
}
export const CONDITION_FOLLOW_REWARD = {
  Normal: {
    multiply: 1,
    everyAccess: 50
  },
  Warning: {
    multiply: 0.5,
    everyAccess: 50
  },
  Danger: {
    multiply: 0,
    everyAccess: 50
  },
}

export const EVENT_LIKE_NAME = "LIKE"
export const EVENT_COMMENT_NAME = "COMMENT"
export const EVENT_DONATE_NAME = "DONATE"
export const EVENT_SHARE_NAME = "SHARE"
export const EVENT_FOLLOW_NAME = "FOLLOW"
export const EVENT_VIEW_NAME = "VIEW"
export const COUNTVIEW_CONFIG = 300000

export const BLOG_EVENT = [EVENT_LIKE_NAME, EVENT_COMMENT_NAME, EVENT_SHARE_NAME, EVENT_VIEW_NAME, EVENT_DONATE_NAME]
export const OWNER_EVENT = [EVENT_FOLLOW_NAME]

export const BLOG_CLAIM_EVENT = ["BLOG", "DONATE", "FOLLOW"] //BLOG: LIKE, SHARE, COMMENT
export const DONATION_FEE = 3
export const COUNT_CHAR_CONDITION = 2500

export const NAME_BLOG = 'column'