const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");

const {
  createDesignColor,
  getDesignColors,
  getDesignColorById,
  getColorsByDesign,
  updateDesignColor,
  deleteDesignColor,
} = require("../controller/color.controller");

// Create Color
router.post("/createDesignColor", createDesignColor);

// Get All Colors
router.get("/getAllColors", getDesignColors);

// Get Colors By Design ID
router.get("/getColorsByDesign/:designId", getColorsByDesign);

// Get Single Color
router.get("/getDesignColorById/:id", getDesignColorById);

// Update Color
router.put("/updateDesignColor/:id", updateDesignColor);

// Delete Color
router.delete("/deleteDesignColor/:id", deleteDesignColor);

module.exports = router;
