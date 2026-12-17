
import express from "express";
import mongoose from "mongoose";
import Application from "../models/Application.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

const allowedStatuses = [
  "Applied",
  "Interview",
  "Selected",
  "Rejected",
];

const validateApplication = (data) => {
  const { company, role, status } = data;

  if (
    typeof company !== "string" ||
    !company.trim() ||
    typeof role !== "string" ||
    !role.trim()
  ) {
    return "Company name and job role are required.";
  }

  if (status && !allowedStatuses.includes(status)) {
    return "Invalid status. Choose Applied, Interview, Selected, or Rejected.";
  }

  const optionalFields = [
    "location",
    "date",
    "interviewDate",
    "notes",
  ];

  for (const field of optionalFields) {
    if (
      data[field] !== undefined &&
      typeof data[field] !== "string"
    ) {
      return `${field} must be a text value.`;
    }
  }

  return null;
};

// Protect all application routes
router.use(authMiddleware);

// GET: Fetch applications belonging to logged-in user
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch applications.",
    });
  }
});

// POST: Add a new application
router.post("/", async (req, res) => {
  try {
    const validationError = validateApplication(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const application = await Application.create({
      userId: req.userId,
      company: req.body.company.trim(),
      role: req.body.role.trim(),
      location: req.body.location || "",
      status: req.body.status || "Applied",
      date: req.body.date || "",
      interviewDate: req.body.interviewDate || "",
      notes: req.body.notes || "",
    });

    res.status(201).json({
      success: true,
      message: "Application added successfully.",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add application.",
    });
  }
});

// PUT: Update an existing application
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const validationError = validateApplication(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId,
      },
      {
        company: req.body.company.trim(),
        role: req.body.role.trim(),
        location: req.body.location || "",
        status: req.body.status || "Applied",
        date: req.body.date || "",
        interviewDate: req.body.interviewDate || "",
        notes: req.body.notes || "",
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update application.",
    });
  }
});

// DELETE: Delete an application
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const application = await Application.findOneAndDelete({
      _id: id,
      userId: req.userId,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete application.",
    });
  }
});

export default router;
