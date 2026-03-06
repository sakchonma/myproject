export const TOKEN_STANDARD = ["ERC-1155", "ERC-721"]
export const SC_STATUS = {
  Pending: "Pending",
  Success: "Success",
  Error: "Error",
  Null: null
}

export const EVENT_NAME = {
  createAgreement: "createAgreement",
  cancelAgreement: "cancelAgreement",
  acceptAgreement: "acceptAgreement",
  rejectAgreement: "rejectAgreement",
  payInterest: "payInterest",
  fullRepayment: "fullRepayment",
  loanForeclosed: "loanForeclosed",
  defaultOnLoan: "defaultOnLoan"
}

export const HISTORY_EVENTS = [EVENT_NAME.createAgreement, EVENT_NAME.cancelAgreement, EVENT_NAME.acceptAgreement]
export const HISTORY_PAYMENT_EVENTS = [EVENT_NAME.payInterest, EVENT_NAME.fullRepayment, EVENT_NAME.loanForeclosed, EVENT_NAME.defaultOnLoan]
export const LIMIT_TIME = 86400000
export const PAYMENT_LIMIT = 4