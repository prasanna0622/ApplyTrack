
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

const allowedFields = [
  "company",
  "role",
  "location",
  "status",
  "date",
  "interviewDate",
  "notes",
];

const isValidDate = (value) => {
  if (value === "") return true;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const validateApplication = (data, isUpdate = false) => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "Invalid request data.";
  }

  const unknownFields = Object.keys(data).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unknownFields.length > 0) {
    return `Unexpected field: ${unknownFields[0]}.`;
  }

  if (Object.keys(data).length === 0) {
    return "Please provide at least one field to update.";
  }

  if (
    !isUpdate &&
    (
      typeof data.company !== "string" ||
      !data.company.trim() ||
      typeof data.role !== "string" ||
      !data.role.trim()
    )
  ) {
    return "Company name and job role are required.";
  }

  if (
    isUpdate &&
    (
      (data.company !== undefined &&
        (typeof data.company !== "string" || !data.company.trim())) ||
      (data.role !== undefined &&
        (typeof data.role !== "string" || !data.role.trim()))
    )
  ) {
    return "Company name and job role cannot be empty.";
  }

  for (const field of allowedFields) {
    if (data[field] !== undefined && typeof data[field] !== "string") {
      return `${field} must be a text value.`;
    }
  }

  if (
    data.status !== undefined &&
    !allowedStatuses.includes(data.status)
  ) {
    return "Invalid status. Choose Applied, Interview, Selected, or Rejected.";
  }

  for (const field of ["date", "interviewDate"]) {
    if (
      data[field] !== undefined &&
      !isValidDate(data[field])
    ) {
      return `${field} must use the YYYY-MM-DD date format.`;
    }
  }

  return null;
};

router.use(authMiddleware);

// GET: Fetch logged-in user's applications
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      applications,
    });
  } catch (error) {
    console.error("Fetch applications error:", error.message);

    return res.status(500).json({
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
      location: req.body.location?.trim() || "",
      status: req.body.status || "Applied",
      date: req.body.date || "",
      interviewDate: req.body.interviewDate || "",
      notes: req.body.notes?.trim() || "",
    });

    return res.status(201).json({
      success: true,
      message: "Application added successfully.",
      application,
    });
  } catch (error) {
    console.error("Add application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to add application.",
    });
  }
});

// PUT: Update one or more fields of an application
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application ID.",
      });
    }

    const validationError = validateApplication(req.body, true);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const updateData = { ...req.body };

    if (updateData.company !== undefined) {
      updateData.company = updateData.company.trim();
    }

    if (updateData.role !== undefined) {
      updateData.role = updateData.role.trim();
    }

    if (updateData.location !== undefined) {
      updateData.location = updateData.location.trim();
    }

    if (updateData.notes !== undefined) {
      updateData.notes = updateData.notes.trim();
    }

    const application = await Application.findOneAndUpdate(
      {
        _id: id,
        userId: req.userId,
      },
      { $set: updateData },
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

    return res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      application,
    });
  } catch (error) {
    console.error("Update application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update application.",
    });
  }
});

// DELETE: Delete an application belonging to the logged-in user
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

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.error("Delete application error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete application.",
    });
  }
});

export default router;
