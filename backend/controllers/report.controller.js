import Assignment from "../models/assignment.model.js";
import Customer from "../models/customer.model.js";
import User from "../models/user.model.js";

export const getReports = async (req, res) => {
  try {
    // Total Recovery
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

    // Pending Collections
    const pendingCollections = await Customer.aggregate([
      {
        $match: {
          status: { $ne: "Recovered" },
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

    // Officer Performance
    const officerPerformance = await Assignment.aggregate([
      {
        $group: {
          _id: "$officer",
          assignedCustomers: {
            $sum: 1,
          },
          recoveredAmount: {
            $sum: "$amountCollected",
          },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "officer",
        },
      },
      {
        $unwind: "$officer",
      },
      {
        $project: {
          _id: 0,
          officerName: "$officer.name",
          assignedCustomers: 1,
          recoveredAmount: 1,
        },
      },
    ]);

    // Estimated Cost Saved
    const fieldVisits = await Assignment.countDocuments({
      visitStatus: "Recovered",
    });

    const estimatedCostSaved = fieldVisits * 500;

    res.status(200).json({
      success: true,

      totalRecovery: totalRecovery[0]?.total || 0,

      estimatedCostSaved,

      pendingCollections: pendingCollections[0]?.total || 0,

      officerPerformance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
