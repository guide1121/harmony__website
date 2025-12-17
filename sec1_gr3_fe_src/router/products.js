const express = require("express");
const path = require("path");
const router = express.Router();

router.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "html", "products_page.html"));
});

router.get("/:id", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "html", "products_des.html"));
});

router.get("/product/checkout", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "html", "checkout_page.html"));
});

router.get("/product/checkout/success", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "html", "checkout_success.html"));
});



module.exports = router;
