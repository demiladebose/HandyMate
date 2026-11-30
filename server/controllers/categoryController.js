const Category = require("../models/Category");

const makeSlug = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// GET /api/categories  (public, active only)
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort("name");
    return res.status(200).json({ categories });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/categories/:id  (public)
const getCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category || !category.isActive) {
      return res.status(404).json({ message: "Category not found" });
    }
    return res.status(200).json({ category });
  } catch (error) {
    return res.status(400).json({ message: "Invalid category id" });
  }
};

// POST /api/categories  (admin)
const createCategory = async (req, res) => {
  try {
    const { name, description, icon, image } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const slug = makeSlug(name);
    const exists = await Category.findOne({ $or: [{ name }, { slug }] });
    if (exists) {
      return res.status(400).json({ message: "Category already exists" });
    }

    const category = await Category.create({
      name,
      slug,
      description,
      icon,
      image,
    });
    return res.status(201).json({ message: "Category created", category });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// PUT /api/categories/:id  (admin)
const updateCategory = async (req, res) => {
  try {
    const { name, description, icon, image, isActive } = req.body;
    const updates = { description, icon, image, isActive };
    if (name) {
      updates.name = name;
      updates.slug = makeSlug(name);
    }
    Object.keys(updates).forEach(
      (k) => updates[k] === undefined && delete updates[k]
    );

    const category = await Category.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    return res.status(200).json({ message: "Category updated", category });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Update failed", error: error.message });
  }
};

// DELETE /api/categories/:id  (admin) - deactivates instead of deleting,
// so existing service listings that use it don't break
const deactivateCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }
    return res.status(200).json({ message: "Category deactivated", category });
  } catch (error) {
    return res.status(400).json({ message: "Invalid category id" });
  }
};

module.exports = {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deactivateCategory,
};
