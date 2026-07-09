import { faker } from "@faker-js/faker";
import Customer from "../models/customer.model.js";

const paymentHistory = ["good", "average", "poor"];

// Real Mumbai-area localities so seeded customers land on the actual map —
// this also means the route planner skips geocoding entirely for these
// customers (lat/lng are pre-filled), so "Generate Route" works instantly
// with zero API calls and produces a route that's actually meaningful.
const LOCALITIES = [
  { area: "Andheri West", pincode: "400058", lat: 19.1358, lng: 72.8354 },
  { area: "Bandra West", pincode: "400050", lat: 19.0596, lng: 72.8295 },
  { area: "Powai", pincode: "400076", lat: 19.1176, lng: 72.906 },
  { area: "Dadar", pincode: "400014", lat: 19.0178, lng: 72.8478 },
  { area: "Malad West", pincode: "400064", lat: 19.1874, lng: 72.8484 },
  { area: "Chembur", pincode: "400071", lat: 19.0522, lng: 72.9005 },
  { area: "Goregaon East", pincode: "400063", lat: 19.1663, lng: 72.8526 },
  { area: "Thane West", pincode: "400601", lat: 19.2183, lng: 72.9781 },
  { area: "Ghatkopar East", pincode: "400077", lat: 19.0857, lng: 72.9081 },
  { area: "Vikhroli", pincode: "400083", lat: 19.105, lng: 72.929 },
  { area: "Kandivali East", pincode: "400101", lat: 19.2041, lng: 72.8697 },
  { area: "Mulund West", pincode: "400080", lat: 19.1726, lng: 72.9425 },
];

// Small random offset (roughly a few hundred meters) so customers in the
// same locality don't all sit on the exact same coordinate.
const jitter = () => (Math.random() - 0.5) * 0.01;

const seedCustomers = async () => {
  try {
    await Customer.deleteMany();

    const customers = [];

    for (let i = 0; i < 100; i++) {
      const locality =
        LOCALITIES[Math.floor(Math.random() * LOCALITIES.length)];

      customers.push({
        name: faker.person.fullName(),
        phone: faker.phone.number("98########"),
        email: faker.internet.email(),

        address: `${faker.location.buildingNumber()}, ${faker.location.street()}, ${locality.area}`,
        city: "Mumbai",
        state: "Maharashtra",
        pincode: locality.pincode,

        // Pre-filled so route generation skips geocoding for seed data.
        latitude: locality.lat + jitter(),
        longitude: locality.lng + jitter(),

        dueAmount: faker.number.int({
          min: 5000,
          max: 200000,
        }),

        daysOverdue: faker.number.int({
          min: 1,
          max: 180,
        }),

        paymentHistory:
          paymentHistory[Math.floor(Math.random() * paymentHistory.length)],

        previousContactAttempts: faker.number.int({
          min: 0,
          max: 6,
        }),
      });
    }

    await Customer.insertMany(customers);

    console.log("Customers Seeded Successfully");
  } catch (error) {
    console.log(error);
  }
};

export default seedCustomers;
