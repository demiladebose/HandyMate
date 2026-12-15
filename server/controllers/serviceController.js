const uploadToCloudinary = require("../utils/uploadToCloudinary");
const ServiceListing = require("../models/ServiceListing");
const Category = require("../models/Category");
const ProviderProfile = require("../models/ProviderProfile");
const mongoose = require("mongoose");
const User = require("../models/User");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const str = (v) => (typeof v === "string" ? v.trim() : "");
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
// GET /api/services?q=&city=&category=&minPrice=&maxPrice=&sort=&page=&limit=
const getServices = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);

    const q = str(req.query.q).slice(0, 60);
    const city = str(req.query.city).slice(0, 60);
    const category = str(req.query.category);
    const sort = str(req.query.sort);

    const match = { isActive: true };

    if (category) {
      if (!mongoose.isValidObjectId(category)) {
        return res.status(400).json({ message: "Invalid category" });
      }
      match.category = new mongoose.Types.ObjectId(category);
    }

    const min = Number(req.query.minPrice);
    const max = Number(req.query.maxPrice);
    if (req.query.minPrice || req.query.maxPrice) {
      match.price = {};
      if (req.query.minPrice && !Number.isNaN(min)) match.price.$gte = min;
      if (req.query.maxPrice && !Number.isNaN(max)) match.price.$lte = max;
    }

    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      match.$or = [{ title: rx }, { description: rx }];
    }

    if (city) {
      const rx = new RegExp(`^${escapeRegex(city)}$`, "i");
      const providerIds = await ProviderProfile.find({
        "serviceAreas.city": rx,
      }).distinct("user");
      match.provider = { $in: providerIds };
    }

    const sortStages = {
      newest: { createdAt: -1, _id: -1 },
      price_asc: { price: 1, _id: 1 },
      price_desc: { price: -1, _id: 1 },
      rating: {
        providerRating: -1,
        providerReviews: -1,
        createdAt: -1,
        _id: 1,
      },
    };
    const sortStage = sortStages[sort] || sortStages.newest;

    const result = await ServiceListing.aggregate([
      { $match: match },
      {
        $lookup: {
          from: ProviderProfile.collection.name,
          localField: "provider",
          foreignField: "user",
          as: "profile",
        },
      },
      {
        $addFields: {
          providerRating: {
            $ifNull: [{ $arrayElemAt: ["$profile.averageRating", 0] }, 0],
          },
          providerReviews: {
            $ifNull: [{ $arrayElemAt: ["$profile.totalReviews", 0] }, 0],
          },
        },
      },
      { $sort: sortStage },
      {
        $facet: {
          items: [
            { $skip: (page - 1) * limit },
            { $limit: limit },
            {
              $lookup: {
                from: Category.collection.name,
                localField: "category",
                foreignField: "_id",
                as: "category",
              },
            },
            {
              $unwind: { path: "$category", preserveNullAndEmptyArrays: true },
            },
            {
              $lookup: {
                from: User.collection.name,
                let: { id: "$provider" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$_id", "$$id"] } } },
                  { $project: { fullName: 1, location: 1, profileImage: 1 } },
                ],
                as: "provider",
              },
            },
            {
              $unwind: { path: "$provider", preserveNullAndEmptyArrays: true },
            },
            { $project: { profile: 0 } },
          ],
          total: [{ $count: "count" }],
        },
      },
    ]);

    const services = result[0].items;
    const total = result[0].total[0]?.count || 0;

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

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    return res.status(200).json({ service });
  } catch (error) {
    return res.status(400).json({
      message: "Could not retrieve service",
      error: error.message,
    });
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
