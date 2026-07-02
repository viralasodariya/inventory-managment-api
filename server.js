const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const pool = require("./src/config/db");
const adminRoutes = require("./src/routes/admin.routes");
const designRoutes = require("./src/routes/design.routes");
const colorRoutes = require("./src/routes/color.routes");
const orderRoutes = require("./src/routes/order.routes");

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/designs", designRoutes);
app.use("/api/colors", colorRoutes);

app.get("/", (req, res) => {
  res.send("Hello, World!");
});
pool
  .connect()
  .then((client) => {
    console.log("Connected to the database successfully.");
    client.release();
  })
  .catch((err) => {
    console.error("Database connection error:", err.message);
  });

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
