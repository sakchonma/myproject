import express from "express"
import {
  CreateGachaSchema,
  CreateGacha,
  AddGachaItemSet,
  AddGachaItemSetSchema,
  RemoveGachaItemSet,
  RemoveGachaItemSetSchema,
  ListGachaSchema,
  ListGacha,
  CreateGachaPurchaseSchema,
  CreateGachaPurchase,
  GachaDetail,
  ClaimGachaItemSetSchema,
  ClaimGachaItemSet,
  ListBoughtGacha,
  ListBoughtGachaSchema,
  UpdateGacha,
  UpdateGachaSchema,
  ListOwnerGacha,
  ActiveGachaSchema,
  ActiveGacha,
  EditTitleItemSetSchema,
  EditTitleItemSet,
  GachaOwnerDetail,
  ListOwnerGachaSchema,
  GachaPurchaseDetail,
  RandomGacha,
  DeleteGachaSchema,
  DeleteGacha,
  ListItemSetByGachaId,
  ListItemSetSchema,
  ListItemSet
} from "../controllers/gacha"
import authorize from "../middlewares/authorize"
import checkAuthorize from "../middlewares/checkAuthorize"
const router = express.Router()

router.post("/list", ListGachaSchema, ListGacha)
router.post("/create", authorize(), CreateGachaSchema, CreateGacha)
router.post("/itemset/add", authorize(), AddGachaItemSetSchema, AddGachaItemSet)
router.delete("/itemset/remove", authorize(), RemoveGachaItemSetSchema, RemoveGachaItemSet)
router.put("/itemset/edittitle", authorize(), EditTitleItemSetSchema, EditTitleItemSet)
router.post("/purchase/create", authorize(), CreateGachaPurchaseSchema, CreateGachaPurchase)
router.put("/itemset/claim", authorize(), ClaimGachaItemSetSchema, ClaimGachaItemSet)
router.post("/purchase/list", authorize(), ListBoughtGachaSchema, ListBoughtGacha)
router.get("/purchase/detail/:purchaseId", authorize(), GachaPurchaseDetail)
router.get("/detail/:gachaId", checkAuthorize, GachaDetail)
router.get("/ownerdetail/:gachaId", authorize(), GachaOwnerDetail)
router.put("/update", authorize(), UpdateGachaSchema, UpdateGacha)
router.post("/listowner", authorize(), ListOwnerGachaSchema, ListOwnerGacha)
router.put("/active", authorize(), ActiveGachaSchema, ActiveGacha)
router.get("/randomgacha", RandomGacha)
router.delete("/delete", authorize(), DeleteGachaSchema, DeleteGacha)
router.get("/itemset/list/:gachaId", checkAuthorize, ListItemSetByGachaId)
router.post("/itemset/list", checkAuthorize, ListItemSetSchema, ListItemSet)

export default router
