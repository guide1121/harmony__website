const express = require("express")
const path = require("path")
const router = express.Router()

router.get('/portal', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","admin_portal.html"))
})

router.get('/products', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","admin_products_manangment_page.html"))
})

router.get('/users', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","admin_users_management.html"))
})

router.get('/nav', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","navbar_admin.html"))
})

router.get('/users/edit', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","admin_edit.html"))
})

router.get('/users/add', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","add_admin.html"))
})

router.get('/products/edit', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","admin_product_edit.html"))
})

router.get('/products/add', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "admin","admin_product_add.html"))
})


module.exports = router;