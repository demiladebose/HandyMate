const uploadToCloudinary = require("../utils/uploadToCloudinary");
const ServiceListing = require("../models/ServiceListing");
const Category = require("../models/Category");
const ProviderProfile = require("../models/ProviderProfile");

const PRICING_TYPES = ["fixed", "hourly", "per_item", "negotiable"];
const MAX_IMAGES = 4;

const uploadFiles = async (files = []) => {
  const results = await Promise.all(
    files.map((f) => uploadToCloudinary(f.buffer, "services"))
  );
  return results.map((r) => r.secure_url);
};

const parseList = (value) => {
  if (!value) return [];
  try {
    const list = JSON.parse(value);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

// POST /api/services
const createService = async (req, res) => {
  try {
    const profile = await ProviderProfile.findOne({ user: req.user._id });
    if (!profile) {
      return res
        .status(400)
        .json({ message: "Create your provider profile first" });
    }

    const {
      category,
      title,
      description,
      price,
      pricingType,
      estimatedDuration,
    } = req.body;

    if (
      !category ||
      !title ||
      !description ||
      price === undefined ||
      price === ""
    ) {
      return res.status(400).json({
        message: "Category, title, description and price are required",
      });
    }
    if (pricingType && !PRICING_TYPES.includes(pricingType)) {
      return res.status(400).json({ message: "Invalid pricing type" });
    }
    if (Number.isNaN(Number(price)) || Number(price) < 0) {
      return res
        .status(400)
        .json({ message: "Price must be a positive number" });
    }

    const cat = await Category.findById(category);
    if (!cat || !cat.isActive) {
      return res.status(400).json({ message: "Invalid or inactive category" });
    }

    // Upload only after the data is valid
    const images = await uploadFiles(req.files);

    const service = await ServiceListing.create({
      provider: req.user._id,
      category,
      title,
      description,
      images,
      price: Number(price),
      pricingType: pricingType || "fixed",
      estimatedDuration: estimatedDuration
        ? Number(estimatedDuration)
        : undefined,
    });

    return res.status(201).json({ message: "Service created", service });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Could not create service", error: error.message });
  }
};

// GET /api/services/mine
const getMyServices = async (req, res) => {
  try {
    const services = await ServiceListing.find({ provider: req.user._id })
      .populate("category", "name icon")
      .sort("-createdAt");
    return res.status(200).json({ services });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

// GET /api/services
const getServices = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);

    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    const [services, total] = await Promise.all([
      ServiceListing.find(filter)
        .populate("category", "name icon")
        .populate("provider", "fullName location profileImage")
        .sort("-createdAt")
        .skip((page - 1) * limit)
        .limit(limit),
      ServiceListing.countDocuments(filter),
    ]);

    return res.status(200).json({
      services,
      page,
      totalPages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Invalid query", error: error.message });
  }
};

// GET /api/services/:id
const getService = async (req, res) => {
  try {
    const service = await ServiceListing.findById(req.params.id)
      .populate("category", "name icon")
      .populate("provider", "fullName location profileImage");

    if (!service || !service.isActive) {
      return res.status(404).json({ message: "Service not found" });
    }
    return res.status(200).json({ service });
  } catch (error) {
    return res.status(400).json({ message: "Invalid service id" });
  }
};

// PUT /api/services/:id
const updateService = async (req, res) => {
  try {
    const service = await ServiceListing.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    if (service.provider.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only edit your own services" });
    }

    const {
      category,
      title,
      description,
      price,
      pricingType,
      estimatedDuration,
    } = req.body;

    if (category !== undefined) {
      const cat = await Category.findById(category);
      if (!cat || !cat.isActive) {
        return res
          .status(400)
          .json({ message: "Invalid or inactive category" });
      }
      service.category = category;
    }
    if (title !== undefined) service.title = title;
    if (description !== undefined) service.description = description;
    if (price !== undefined) {
      if (Number.isNaN(Number(price)) || Number(price) < 0) {
        return res.status(400).json({ message: "Invalid price" });
      }
      service.price = Number(price);
    }
    if (pricingType !== undefined) {
      if (!PRICING_TYPES.includes(pricingType)) {
        return res.status(400).json({ message: "Invalid pricing type" });
      }
      service.pricingType = pricingType;
    }
    if (estimatedDuration !== undefined && estimatedDuration !== "") {
      service.estimatedDuration = Number(estimatedDuration);
    }

    // Remove photos the provider deleted, then add new ones
    const removed = parseList(req.body.removedImages);
    const kept = (service.images || []).filter((url) => !removed.includes(url));
    const incoming = req.files || [];

    if (kept.length + incoming.length > MAX_IMAGES) {
      return res.status(400).json({
        message: `A service can have at most ${MAX_IMAGES} photos`,
      });
    }

    const uploaded = await uploadFiles(incoming);
    service.images = [...kept, ...uploaded];

    await service.save();
    return res.status(200).json({ message: "Service updated", service });
  } catch (error) {
    return res
      .status(400)
      .json({ message: "Update failed", error: error.message });
  }
};

// PUT /api/services/:id/status
const toggleServiceStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== "boolean") {
      return res
        .status(400)
        .json({ message: "isActive must be true or false" });
    }
    const service = await ServiceListing.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    if (service.provider.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only change your own services" });
    }
    service.isActive = isActive;
    await service.save();
    return res.status(200).json({ service });
  } catch (error) {
    return res.status(400).json({ message: "Invalid service id" });
  }
};

// DELETE /api/services/:id
const deleteService = async (req, res) => {
  try {
    const service = await ServiceListing.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    if (service.provider.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "You can only delete your own services" });
    }
    await service.deleteOne();
    return res.status(200).json({ message: "Service deleted" });
  } catch (error) {
    return res.status(400).json({ message: "Invalid service id" });
  }
};

module.exports = {
  createService,
  getMyServices,
  getServices,
  getService,
  updateService,
  toggleServiceStatus,
  deleteService,
};
