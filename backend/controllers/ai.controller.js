import Customer from "../models/customer.model.js";
import User from "../models/user.model.js";
import Assignment from "../models/assignment.model.js";

import priorityCalculator from "../utils/priorityCalculator.js";

import geminiService from "../services/gemini.service.js";

export const getCustomerInsight = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }


    const priority = priorityCalculator(customer);

    const aiResponse = await geminiService.generateCustomerInsight({
      ...customer.toObject(),

      priorityScore: priority.priorityScore,

      recommendedAction: priority.recommendedAction,
    });

    res.status(200).json({
      success: true,

      customerId: customer._id,

      customerName: customer.name,

      dueAmount: customer.dueAmount,

      priorityScore: priority.priorityScore,

      recommendedAction: priority.recommendedAction,

      aiInsight: aiResponse,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getAISummary = async (req, res) => {
  try {
    const totalCustomers = await Customer.countDocuments();

    const highPriorityCustomers = await Customer.countDocuments({
      priorityScore: {
        $gte: 70,
      },
    });

    const pendingCollections = await Customer.aggregate([
      {
        $match: {
          status: {
            $ne: "Recovered",
          },
        },
      },

      {
        $group: {
          _id: null,
          total: {
            $sum: "$dueAmount",
          },
        },
      },
    ]);

    const totalRecovery = await Assignment.aggregate([
      {
        $group: {
          _id: null,
          total: {
            $sum: "$amountCollected",
          },
        },
      },
    ]);

    const leastBusyOfficer = await User.findOne({
      role: "officer",
    }).sort({
      assignedCustomers: 1,
    });

    const mostBusyOfficer = await User.findOne({
      role: "officer",
    }).sort({
      assignedCustomers: -1,
    });

    const aiSummary = await geminiService.generateManagerSummary({
      totalCustomers,

      highPriorityCustomers,

      pendingCollections: pendingCollections[0]?.total || 0,

      totalRecovery: totalRecovery[0]?.total || 0,

      leastBusyOfficer: leastBusyOfficer?.name,

      mostBusyOfficer: mostBusyOfficer?.name,
    });

    res.status(200).json({
      success: true,

      statistics: {
        totalCustomers,

        highPriorityCustomers,

        pendingCollections: pendingCollections[0]?.total || 0,

        totalRecovery: totalRecovery[0]?.total || 0,
      },

      aiSummary,
    });
  } catch (error) {
    res.status(500).json({
      success: false,

      message: error.message,
    });
  }
};
