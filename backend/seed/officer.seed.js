import bcrypt from "bcryptjs";
import User from "../models/user.model.js";

const seedOfficers = async () => {
  try {
    await User.deleteMany();

    const password = await bcrypt.hash("password123", 10);

    const users = [
      {
        name: "Manager",
        email: "manager@acecollect.com",
        password,
        role: "manager",
        phone: "9876543210",
      },
    ];

    for (let i = 1; i <= 5; i++) {
      users.push({
        name: `Officer ${i}`,
        email: `officer${i}@acecollect.com`,
        password,
        role: "officer",
        phone: `98765432${10 + i}`,
      });
    }

    await User.insertMany(users);

    console.log("Users Seeded Successfully");
  } catch (error) {
    console.log(error);
  }
};

export default seedOfficers;
