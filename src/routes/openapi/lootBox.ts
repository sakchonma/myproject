import express from "express"
import {
  CreateLootBox,
  CreateLootBoxSchema,
  ListLootboxKeyUser,
  GenerateKeyOpenSchema,
  GenerateKeyOpen,
  ListLootboxProjectSchema,
  ListLootboxProject,
  DetailLootboxProject,
  ListLootboxProjectKeySchema,
  ListLootboxProjectKey,
  ListLootboxUserItemSchema,
  ListLootboxUserItem,
  ListLootboxProjectItemUserSchema,
  ListLootboxProjectItemUser,
  DetailLootboxProjectKey,
  DetailLootboxProjectItemUser,
  ListLootboxKeyUserSchema,
  CategoryLootbox,
  DetailLootboxProjectSchema,
  ListTransactionEventSchema,
  ListTransactionEvent,
  DetailBalance,
  UpdateLootBoxProfileSchema,
  UpdateLootBoxProfile,
  DetailProfileUser,
  StatusLootboxProject,
  StatusLootboxProjectSchema,
  ItemRandom,
  ListLootBoxItemSchema,
  ListLootBoxItem,
  ListLootBoxUserSchema,
  ListLootBoxUser,
  ListLootboxRandomHistorySchema,
  ListLootboxRandomHistory,
  DetailRandomLootBox
} from "../../controllers/openapi/lootBox"
import authOpenApi from "../../middlewares/authOpenApi"
import authorize from "../../middlewares/authorize"

const router = express.Router()

router.post("/create", authOpenApi("LootBox"), CreateLootBoxSchema, CreateLootBox)
router.post("/key/user/list", authOpenApi("LootBox"), ListLootboxKeyUserSchema, ListLootboxKeyUser)
router.post("/generate/key/open", authOpenApi("LootBox"), GenerateKeyOpenSchema, GenerateKeyOpen)
router.post("/project/list", authOpenApi("LootBox"), ListLootboxProjectSchema, ListLootboxProject)
router.get("/project/detail/:boxId", authOpenApi("LootBox"), DetailLootboxProjectSchema, DetailLootboxProject)
router.post("/project/key/list", authOpenApi("LootBox"), ListLootboxProjectKeySchema, ListLootboxProjectKey)
router.post("/item/user/list", authOpenApi("LootBox"), ListLootboxUserItemSchema, ListLootboxUserItem)
router.post("/project/item/user/list", authOpenApi("LootBox"), ListLootboxProjectItemUserSchema, ListLootboxProjectItemUser)
router.get("/project/key/detail/:address/:lootBoxId", authOpenApi("LootBox"), DetailLootboxProjectKey)
router.get("/project/item/user/detail/:lootBoxId", authorize(), DetailLootboxProjectItemUser)
router.get("/project/status/:lootBoxId", authOpenApi("LootBox"), StatusLootboxProjectSchema, StatusLootboxProject)
router.get("/category", authOpenApi("LootBox"), CategoryLootbox)
router.post("/transaction/event/list", ListTransactionEventSchema, ListTransactionEvent)
router.get("/balance/:address/:type", DetailBalance)
router.post("/profile/update", authorize(), UpdateLootBoxProfileSchema, UpdateLootBoxProfile)
router.get("/profile/user", authorize(), DetailProfileUser)
router.get("/item/random/:requestId", authorize(), ItemRandom)
router.post("/item/list", authorize(), ListLootBoxItemSchema, ListLootBoxItem)
router.post("/user/box/list", authorize(), ListLootBoxUserSchema, ListLootBoxUser)
router.post("/random/history", authOpenApi("LootBox"), ListLootboxRandomHistorySchema, ListLootboxRandomHistory)
router.get("/random/:requestId", authOpenApi("LootBox"), DetailRandomLootBox)

export default router