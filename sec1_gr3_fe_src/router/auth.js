const express = require("express")
const path = require("path")
const router = express.Router()

router.get('/signin', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "signin_user_page.html"))
})


router.get('/signup', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "signup_user_page.html"))
})





module.exports = router;