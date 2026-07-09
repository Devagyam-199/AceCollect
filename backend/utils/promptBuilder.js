export const buildCustomerInsightPrompt = (customer) => `
You are an AI Collection Recovery Assistant for a lending company.

Analyze the customer details and generate intelligent recovery insights.

Customer Details

Name: ${customer.name}
City: ${customer.city}
Due Amount: ₹${customer.dueAmount}
Days Overdue: ${customer.daysOverdue}
Payment History: ${customer.paymentHistory}
Previous Contact Attempts: ${customer.previousContactAttempts}
Priority Score: ${customer.priorityScore}
Recommended Action: ${customer.recommendedAction}

Return ONLY valid JSON.

{
  "recoveryChance": 75,
  "priority": "High",
  "summary": "One short sentence (max 15 words).",
  "why": "Maximum 8 words explaining the reason.",
  "recommendation": "One of: Call First, Field Visit, Follow Later",
  "risk": "Low, Medium or High"
}

Rules:
- Keep summary under 15 words.
- Keep why under 8 words.
- Do NOT use bullet points.
- Be concise and executive-friendly.
`;

export const buildManagerSummaryPrompt = (data) => `
You are the AI Operations Manager of a financial collections company.

Today's Statistics

Total Customers : ${data.totalCustomers}

High Priority Customers : ${data.highPriorityCustomers}

Pending Collections : ₹${data.pendingCollections}

Recovered Amount : ₹${data.totalRecovery}

Least Busy Officer : ${data.leastBusyOfficer}

Most Busy Officer : ${data.mostBusyOfficer}

Generate exactly 5 actionable business insights.

Return ONLY valid JSON.

{
    "summary":[
        "...",
        "...",
        "...",
        "...",
        "..."
    ]
}
`;

export const buildOfficerPerformancePrompt = (officer) => `
You are an HR Performance Analyst.

Officer Details

Name : ${officer.name}

Assigned Customers : ${officer.assignedCustomers}

Recovered Customers : ${officer.recoveredCustomers}

Recovery Rate : ${officer.recoveryRate}

Recovered Amount : ₹${officer.recoveredAmount}

Return ONLY valid JSON.

{
  "rating":"Excellent",

  "strengths":[
      "...",
      "...",
      "..."
  ],

  "improvements":[
      "...",
      "...",
      "..."
  ],

  "managerRecommendation":"..."
}
`;
