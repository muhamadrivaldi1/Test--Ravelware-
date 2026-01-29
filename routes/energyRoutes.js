const express = require("express");
const router = express.Router();
const controller = require("../controllers/energyController");

router.get("/realtime/:panel", controller.realtime);

module.exports = router;