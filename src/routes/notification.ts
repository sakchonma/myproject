import express from "express"
import {
  ListNotificationSchema,
  ListNotification,
  UpdateNotificationSchema,
  UpdateNotification,
  ListTodayNotification,
  ListPreviousNotificationSchema,
  ListPreviousNotification
} from "../controllers/notification"
import authorize from "../middlewares/authorize"

const router = express.Router()
router.post("/list", authorize(), ListNotificationSchema, ListNotification)
router.put("/update", authorize(), UpdateNotificationSchema, UpdateNotification)
router.get("/list/today", authorize(), ListTodayNotification)
router.post("/list/previous", authorize(), ListPreviousNotificationSchema, ListPreviousNotification)

export default router