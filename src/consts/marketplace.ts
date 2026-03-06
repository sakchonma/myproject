export const TOKEN_STANDARD = ["ERC-721", "ERC-1155", "ERC-20"]
export const QUANTITY = ["All", "Single", "Bundles"]
export const PRICE_MIN = '0'
export const PRICE_MAX = '10000'
export const CREATED_AT = ["Recently created", "Oldest"]
export const OFFER_STATUS = ["Pending", "Countered", "Waiting", "Accepted", "Completed"]
export const OFFER_ROLE = ["Owner", "User", "Buyer", "Seller"]
export const IS_SC_STATUS = ["Pending", "Error", "Success", null]
export const TYPE_SELL = ["fixedPrice", "timedAuction"]
export const TYPE = ["item", "bundles"]
export const WAITING_SORT = ["Oldest", "Recently created"]
export const SORT = ["Recently listed", "Recently sold", "Ending soon", "Price high to low", "Price low to high", "Most viewed", "Oldest"]
export const EVENT_NAME = [
  "createItem",
  "updateItem",
  "deleteItem",
  "createBundle",
  "updateBundle",
  "deleteBundle",
  "sell",
  "updateSell",
  "cancelSell",
  "buy",
  "buyerMake",
  "buyerCounter",
  "buyerAccept",
  "buyerUpdate",
  "sellerCounter",
  "sellerAccept",
]
export const EVENT_NAMES = {
  SELL: "sell",
}

export const PURCHASE_SC_STATUS = ["Pending", "Success", "Completed", "Error"]
export const COLLECTION_LIMIT = 10