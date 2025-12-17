const express = require("express")
const path = require("path")
const router = express.Router()

router.get('/', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "search_page.html"))
})


router.get('/results', (req,res) => {
    res.sendFile(path.join(__dirname, "..","html", "product_search_result_page.html"))
})


module.exports = router;