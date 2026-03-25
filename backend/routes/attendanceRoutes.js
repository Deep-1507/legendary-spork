const express = require("express");
const router = express.Router();

const attendanceController =
  require("../controllers/attendanceController");

router.post(
  "/start-session",
  attendanceController.startSessionController
);

router.post(
  "/upload",
  attendanceController.uploadImage
);

router.post(
  "/end-session",
  attendanceController.endSessionController
);

router.get(
  "/session-status",
  attendanceController.getSessionStatusController
);

router.get(
  "/attendance",
  attendanceController.getAttendanceController
);

module.exports = router;