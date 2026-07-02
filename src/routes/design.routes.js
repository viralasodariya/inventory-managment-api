const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");

const {
  createDesign,
  getDesigns,
  getDesignById,
  updateDesign,
  deleteDesign,
} = require("../controller/design.controller");

// CREATE
router.post("/createDesign", createDesign);

// GET ALL
router.get("/getAlldesign", getDesigns);

// GET ONE
router.get("/getDesignById/:id", getDesignById);

// UPDATE
router.put("/updateDesign/:id", updateDesign);

// DELETE
router.delete("/deleteDesign/:id", deleteDesign);

module.exports = router;
