const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");

const { uploadOrder } = require("../controller/order.controller");

router.post("/uploadOrder", uploadOrder);

module.exports = router;
