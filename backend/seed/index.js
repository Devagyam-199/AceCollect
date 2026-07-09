import dotenv from "dotenv";
import connectDB from "../config/db.js";

import seedOfficers from "./officer.seed.js";
import seedCustomers from "./customer.seed.js";

dotenv.config();

const runSeed = async () => {
  try {
    await connectDB();

    await seedOfficers();
    await seedCustomers();

    console.log("Database Seeded Successfully");

    process.exit();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};

runSeed();
