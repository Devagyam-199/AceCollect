import Customer from "../models/customer.model.js";
import priorityCalculator from "../utils/priorityCalculator.js";

// Generate priority for all customers
export const generatePriority = async (req, res) => {
  try {
    const customers = await Customer.find();

    for (const customer of customers) {
      const result = priorityCalculator(customer);

      customer.priorityScore = result.priorityScore;
      customer.recommendedAction = result.recommendedAction;

      await customer.save();
    }

    res.status(200).json({
      success: true,
      message: "Priority generated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get high-priority customers
export const getHighPriorityCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({
      priorityScore: { $gte: 70 },
    }).sort({ priorityScore: -1 });

    res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
