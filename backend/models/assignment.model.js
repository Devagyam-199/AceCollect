import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    officer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    visitStatus: {
      type: String,
      enum: ["Pending", "Visited", "Recovered"],
      default: "Pending",
    },

    remarks: {
      type: String,
      default: "",
    },

    amountCollected: {
      type: Number,
      default: 0,
    },

    visitedAt: Date,
  },
  { timestamps: true },
);

export default mongoose.model("Assignment", assignmentSchema);
