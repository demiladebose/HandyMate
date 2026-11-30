const express = require("express");
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deactivateCategory,
} = require("../controllers/categoryController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/", getCategories);
router.get("/:id", getCategory);

router.post("/", protect, authorizeRoles("admin"), createCategory);
router.put("/:id", protect, authorizeRoles("admin"), updateCategory);
router.delete("/:id", protect, authorizeRoles("admin"), deactivateCategory);

module.exports = router;
