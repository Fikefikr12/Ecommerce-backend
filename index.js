//" node-exp "  to create server command

// load the enviromental variable from dotenv file
// dotenv.config();
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

const dotenv = require("dotenv");

const bodyParser = require("body-parser");
const productRoute = require("./routes/products");
const authRoute = require("./routes/auth");
const userRoute = require("./routes/users");
const orderRoute = require("./routes/orders");
const cartRoute = require("./routes/cart");
const categoryRoute = require("./routes/category");
const reviewRoute = require("./routes/review");
const paymentRoute = require("./routes/payment");
const wishlistRoute = require("./routes/wishList");
const bannerRoute = require("./routes/banner");
const brandRoute = require("./routes/brands");
const addressRoute = require("./routes/address");
const chapaRoute = require("./routes/chapaRoutes");

app.use(cors()); // to display data on chrome or frontend
//app.use('/uploads',express.static('uploads'));
app.use(bodyParser.json()); // parsing json request
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(
  "/api/chapa/webhook",
  express.raw({ type: "application/json" }),
  (req, res, next) => {
    req.rawBody = req.body;
    req.body = JSON.parse(req.body.toString("utf8"));
    next();
  },
);

const PORT = process.env.PORT || 5000;
const MONGOURL = process.env.MONGO_URL;

// to view on browser
//app.get("/", (req, res) => res.send("Hello Wofikerld!"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Ecommerce API is running",
  });
});

mongoose
  .connect(MONGOURL)
  .then(() => {
    console.log("Database connected successful");
    app.listen(PORT, "0.0.0.0", () =>
      console.log(` Server is running on port ${PORT}!`),
    );
  })
  .catch((err) => console.log(err));
//console.log(process.env.MONGO_URL);
app.use("/api/", authRoute);
app.use("/api/products", productRoute);
app.use("/api/users", userRoute);
app.use("/api/orders", orderRoute);
app.use("/api/cart", cartRoute);
app.use("/api/category", categoryRoute);
app.use("/api/reviews", reviewRoute);
app.use("/api/payments", paymentRoute);
app.use("/api/wishlist", wishlistRoute);
app.use("/api/banners", bannerRoute);
app.use("/api/brands", brandRoute);
app.use("/api/addresses", addressRoute);
app.use("/api/chapa", chapaRoute);
// start server------------------------ npm start
