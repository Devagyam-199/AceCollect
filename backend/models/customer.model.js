import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    email: {
      type: String,
    },

    address: {
      type: String,
      required: true,
    },

    city: {
      type: String,
      required: true,
    },

    state: {
      type: String,
      required: true,
    },

    pincode: {
      type: String,
      required: true,
    },

    // Cached geocoded coordinates — filled in lazily the first time a route
    // is generated for a customer, so repeat route requests skip re-geocoding.
    latitude: {
      type: Number,
      default: null,
    },

    longitude: {
      type: Number,
      default: null,
    },

    dueAmount: {
      type: Number,
      required: true,
    },

    daysOverdue: {
      type: Number,
      required: true,
    },

    paymentHistory: {
      type: String,
      enum: ["good", "average", "poor"],
      default: "average",
    },

    previousContactAttempts: {
      type: Number,
      default: 0,
    },

    priorityScore: {
      type: Number,
      default: 0,
    },

    recommendedAction: {
      type: String,
      enum: ["Call", "Field Visit", "Follow Later"],
      default: "Call",
    },

    status: {
      type: String,
      enum: ["Pending", "Assigned", "Recovered"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Customer", customerSchema);
