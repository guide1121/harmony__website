const express = require("express")
const dotenv = require("dotenv")
const path = require("path")
const app = express()
const router = express.Router()
const productRouter = require("./router/products")
const ourteamRouter = require("./router/ourteam")
const categoryRouter = require("./router/category")
const searchRouter = require("./router/search")
const authRouter = require("./router/auth")
const adminRouter = require("./router/admin")
const userRouter = require("./router/user")

dotenv.config()



app.use('/public', express.static('public'));
app.use(express.static(path.join(__dirname, "html")))
app.use(express.static(path.join(__dirname,"assets")))
app.use(express.static(path.join(__dirname,"js")))


app.use(router)
app.use("/products", productRouter)
app.use("/ourteam", ourteamRouter)
app.use("/category", categoryRouter)
app.use("/search", searchRouter)
app.use("/search", searchRouter)
app.use("/auth", authRouter)
app.use("/admin", adminRouter)
app.use("/user", userRouter)


router.get('/', (req,res) => {
    res.sendFile(path.join(__dirname, "html", "landing_page.html"))
})

router.get('/nav', (req,res) => {
    res.sendFile(path.join(__dirname, "html", "navbar.html"))
})

app.listen(process.env.PORT, (err) => {
    if(err) throw err
    console.log("Frontend server Start at port " + process.env.PORT);
})


