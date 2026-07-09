const priorityCalculator = (customer) => {
  let score = 0;

  // Due Amount
  if (customer.dueAmount >= 100000) score += 40;
  else if (customer.dueAmount >= 50000) score += 30;
  else score += 20;

  // Days Overdue
  if (customer.daysOverdue >= 90) score += 30;
  else if (customer.daysOverdue >= 30) score += 20;
  else score += 10;

  // Payment History
  if (customer.paymentHistory === "poor") score += 20;
  else if (customer.paymentHistory === "average") score += 10;

  // Contact Attempts
  if (customer.previousContactAttempts >= 3) score += 10;

  let recommendedAction = "Follow Later";

  if (score >= 70) {
    recommendedAction = "Field Visit";
  } else if (score >= 40) {
    recommendedAction = "Call";
  }

  return {
    priorityScore: score,
    recommendedAction,
  };
};

export default priorityCalculator;
