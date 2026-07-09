import Customer from "../models/customer.model.js";
import Assignment from "../models/assignment.model.js";

export const getDashboard = async (req, res) => {
  try {
    const totalCustomers = await Customer.countDocuments();

    const highPriorityCustomers = await Customer.countDocuments({
      priorityScore: {
        $gte: 70,
      },
    });

    const assignedCustomers = await Customer.countDocuments({
      status: "Assigned",
    });

    const recoveredCustomers = await Customer.countDocuments({
      status: "Recovered",
    });

    const totalDue = await Customer.aggregate([
      {
        $group: {
          _id: null,
          total: {
            $sum: "$dueAmount",
          },
        },
      },
    ]);

    const recoveredAmount = await Assignment.aggregate([
      {
        $group: {
          _id: null,
          total: {
            $sum: "$amountCollected",
          },
        },
      },
    ]);

    res.status(200).json({
      success: true,

      totalCustomers,

      totalDueAmount: totalDue[0]?.total || 0,

      highPriorityCustomers,

      assignedCustomers,

      recoveredCustomers,

      estimatedRecovery: recoveredAmount[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
