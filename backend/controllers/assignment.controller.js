import Assignment from "../models/assignment.model.js";
import Customer from "../models/customer.model.js";
import User from "../models/user.model.js";
import priorityCalculator from "../utils/priorityCalculator.js";

// Assign customer to officer
export const assignCustomer = async (req, res) => {
  try {
    const { customerId, officerId, assignedBy } = req.body;

    const customer = await Customer.findById(customerId);
    const officer = await User.findById(officerId);

    if (!customer || !officer) {
      return res.status(404).json({
        success: false,
        message: "Customer or Officer not found",
      });
    }

    const assignment = await Assignment.create({
      customer: customerId,
      officer: officerId,
      assignedBy,
    });

    customer.status = "Assigned";
    await customer.save();

    officer.assignedCustomers += 1;
    await officer.save();

    res.status(201).json({
      success: true,
      message: "Customer Assigned Successfully",
      assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all assignments
export const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate("customer")
      .populate("officer", "-password")
      .populate("assignedBy", "-password");

    res.status(200).json({
      success: true,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get assignments by officer
export const getOfficerAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find({
      officer: req.params.id,
    }).populate("customer");

    res.status(200).json({
      success: true,
      assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update assignment — handles partial payments correctly:
// - amountCollected is treated as the running total collected on this
//   assignment, so each update only deducts the *new* amount collected
//   since the last update from the customer's outstanding dueAmount.
// - visitStatus can only actually become "Recovered" once dueAmount hits
//   zero — if the officer marks "Recovered" but money is still owed, it's
//   downgraded to "Visited" and the remaining balance is returned so the
//   frontend can show it clearly.
// - priorityScore is recalculated after every update, since dueAmount
//   (and therefore urgency) may have changed.
export const updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    const customer = await Customer.findById(assignment.customer);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found for this assignment",
      });
    }

    const previousAmountCollected = assignment.amountCollected || 0;
    const newAmountCollected =
      req.body.amountCollected != null
        ? Number(req.body.amountCollected)
        : previousAmountCollected;

    // Only the *newly* collected portion since the last update should come
    // off the customer's outstanding balance.
    const additionalCollection = newAmountCollected - previousAmountCollected;

    const { amountCollected, ...otherUpdates } = req.body;
    Object.assign(assignment, otherUpdates);
    assignment.amountCollected = newAmountCollected;

    if (additionalCollection !== 0) {
      customer.dueAmount = Math.max(
        customer.dueAmount - additionalCollection,
        0,
      );
    }

    if (customer.dueAmount <= 0) {
      customer.dueAmount = 0;
      customer.status = "Recovered";
      assignment.visitStatus = "Recovered";
    } else {
      // Money is still owed — never let the assignment claim "Recovered".
      if (assignment.visitStatus === "Recovered") {
        assignment.visitStatus = "Visited";
      }
      customer.status = "Assigned";
    }

    const { priorityScore, recommendedAction } = priorityCalculator(customer);
    customer.priorityScore = priorityScore;
    customer.recommendedAction = recommendedAction;

    await customer.save();
    await assignment.save();

    res.status(200).json({
      success: true,
      message:
        customer.dueAmount === 0
          ? "Assignment fully recovered"
          : "Partial payment recorded — balance still pending",
      assignment,
      customer,
      remainingAmount: customer.dueAmount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
