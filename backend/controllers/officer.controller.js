import User from "../models/user.model.js";
import Assignment from "../models/assignment.model.js";
import geminiService from "../services/gemini.service.js";

// GET ALL OFFICERS
export const getOfficers = async (req, res) => {
  try {
    const officers = await User.find({ role: "officer" }).select("-password");

    res.status(200).json({
      success: true,
      count: officers.length,
      officers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET OFFICER BY ID
export const getOfficerById = async (req, res) => {
  try {
    const officer = await User.findOne({
      _id: req.params.id,
      role: "officer",
    }).select("-password");

    if (!officer) {
      return res.status(404).json({
        success: false,
        message: "Officer not found",
      });
    }

    res.status(200).json({
      success: true,
      officer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE OFFICER
export const updateOfficer = async (req, res) => {
  try {
    const officer = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "officer",
      },
      req.body,
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!officer) {
      return res.status(404).json({
        success: false,
        message: "Officer not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Officer updated successfully",
      officer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getOfficerPerformance = async (req, res) => {
  try {
    const officers = await User.find({
      role: "officer",
    }).select("-password");

    const performance = [];

    for (const officer of officers) {
      const assignments = await Assignment.find({
        officer: officer._id,
      });

      const assignedCustomers = assignments.length;

      const recoveredCustomers = assignments.filter(
        (a) => a.visitStatus === "Recovered",
      ).length;

      const recoveredAmount = assignments.reduce(
        (sum, a) => sum + (a.amountCollected || 0),
        0,
      );

      const recoveryRate =
        assignedCustomers === 0
          ? 0
          : Number(((recoveredCustomers / assignedCustomers) * 100).toFixed(1));

      performance.push({
        officerId: officer._id,
        name: officer.name,
        email: officer.email,
        phone: officer.phone,
        assignedCustomers,
        recoveredCustomers,
        recoveryRate,
        recoveredAmount,
      });
    }

    res.status(200).json({
      success: true,
      performance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getOfficerPerformanceById = async (req, res) => {
  try {
    const officer = await User.findOne({
      _id: req.params.id,
      role: "officer",
    }).select("-password");

    if (!officer) {
      return res.status(404).json({
        success: false,
        message: "Officer not found",
      });
    }

    const assignments = await Assignment.find({
      officer: officer._id,
    });

    const assignedCustomers = assignments.length;

    const recoveredCustomers = assignments.filter(
      (a) => a.visitStatus === "Recovered",
    ).length;

    const recoveredAmount = assignments.reduce(
      (sum, a) => sum + (a.amountCollected || 0),
      0,
    );

    const recoveryRate =
      assignedCustomers === 0
        ? 0
        : Number(((recoveredCustomers / assignedCustomers) * 100).toFixed(1));

    const aiReport = await geminiService.generateOfficerPerformance({
      name: officer.name,
      assignedCustomers,
      recoveredCustomers,
      recoveryRate,
      recoveredAmount,
    });

    res.status(200).json({
      success: true,
      officer,
      metrics: {
        assignedCustomers,
        recoveredCustomers,
        recoveryRate,
        recoveredAmount,
      },
      aiReport,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
