// ------------------ IMPORT ------------------
const express = require("express");
const app = express();
const router = express.Router();
const dotenv = require("dotenv");
const mysql = require("mysql2");
const path = require("path");
const jwt = require("jwt-simple");
const passport = require("passport");
const cors = require("cors");
const multer = require("multer"); //file upload handler
app.use(cors());
const { ExtractJwt, Strategy: JwtStrategy } = require("passport-jwt");
dotenv.config();

// กำหนดที่เก็บไฟล์
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "../sec1_gr3_fe_src/public/images/products/"); // โฟลเดอร์เก็บรูป
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // ตั้งชื่อไฟล์ใหม่
  },
});

const upload = multer({ storage: storage });

// ------------------ DB CONNECTION ------------------
const conn = mysql.createConnection({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USERNAME,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
});

const promiseCon = conn.promise();

// ------------------ MIDDLEWARE ------------------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());
app.use(cors());

app.use("/", express.static(path.join(__dirname, "public")));
app.use(router);


// ------------------ SECRET KEY ------------------
const SECRET = "USER_SECRET_KEY";

// ------------------ LOGIN CHECK (DB) ------------------
const loginUsename = (req, res, next) => {
  const Email = req.body.Email;
  const Password = req.body.Password;

  const sql = `SELECT * FROM User WHERE Email = ? AND Password = ?`;

  conn.query(sql, [Email, Password], (err, results) => {
    if (err) return res.send("Database error");

    if (results.length === 0) {
      return res
        .status(401)
        .json({ success: false, message: "Email or password is incorrect" });
    }

    req.user = results[0]; // ส่งข้อมูล user ไปให้ login Handler
    console.log("Logging in");
    next();
  });
};

// ------------------ JWT STRATEGY ------------------
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromHeader("authorization"),
  secretOrKey: SECRET,
};

const jwtAuth = new JwtStrategy(jwtOptions, (payload, done) => {
  const sql = `SELECT * FROM User WHERE Email = ?`;

  conn.query(sql, [payload.sub], (err, results) => {
    if (err) return done(err, false);
    if (results.length === 0) return done(null, false);

    const user = results[0];

    return done(null, user);
  });
});

passport.use(jwtAuth);

// Middleware ใช้ตรวจ JWT
const requireJWTAuth = passport.authenticate("jwt", { session: false });

/*
  Testing Login 
  method : post
  URL: http://localhost:8080/login
  body: 
  {
    "Email": "user777@yahoo.com",
    "Password": "HyxcBbohbD"
  },
  {
    "Email": "user784@gmail.com",
    "Password": "QHRrLmlpuW"
  },
  {
    "Email": "guide@admin.com",
    "Password": "123"
  },
  {
    "Email": "adminPhilia903@gmail.com",
    "Password": "oIrznppLVv"
  }
  
*/
// ------------------ LOGIN ROUTE ------------------ //
router.post("/login", loginUsename, (req, res) => {
  const payload = {
    sub: req.user.Email,
    role: req.user.Role_ID,
    iat: new Date().getTime(),
  };

  const token = jwt.encode(payload, SECRET);

  //TESTCASE REQUIRE!!
  // บันทึก LoginLog
  const logSql = `INSERT INTO user_login (LoginDate, User_ID) VALUES (?, ?)`;
  const loginDate = new Date(); // วันเวลาปัจจุบัน
  const userId = req.user.User_ID;

  conn.query(logSql, [loginDate, userId], (err, result) => {
    if (err) {
      console.error("Failed to log login:", err.message);
      // ไม่ต้อง return error เพราะ login สำเร็จแล้ว
    }
  });

  res.send({
    success: true,
    message: "Login success",
    token: token,
    user: {
      id: req.user.User_ID,
      email: req.user.Email,
      role: req.user.Role_ID,
    },
  });
});

// ------------------ CRUD ------------------
/*
  Testing insert a Product
  method : post
  URL: http://localhost:8080/product
  user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
  body: raw JSON (ไฟล์รูปจะเป็น undefined)
  {
  "product_name": "Sneakers รุ่น StreetFlex",
  "product_price": 2590,
  "product_description": "รองเท้าผ้าใบแฟชั่นสไตล์สตรีท น้ำหนักเบา พื้นรองรับแรงกระแทก",
  "product_gender": "Unisex",
  "category_id": 1,
  "remaining_quantity": 35
}

body: form-data (เลือกไฟล์รูปจากเครื่อง)
{
  "product_name": "Sneakers รุ่น StreetFlex",
  "product_price": 2590,
  "product_description": "รองเท้าผ้าใบแฟชั่นสไตล์สตรีท น้ำหนักเบา พื้นรองรับแรงกระแทก",
  "product_gender": "Unisex",
  "category_id": 1,
  "remaining_quantity": 35
  "image": <<เลือกไฟล์จากเครื่อง>>
}

*/

// Endpoint สำหรับเพิ่มสินค้า
router.post("/product", requireJWTAuth,upload.single("image"), async (req, res) => {
  try {
    const {
      product_name,
      product_price,
      product_description,
      product_gender,
      category_id,
      remaining_quantity,
    } = req.body;
    const imagePath = req.file
      ? `/public/images/products/${req.file.filename}`
      : null;

    // insert product
    const [result] = await promiseCon.query(
      "INSERT INTO product (product_name, product_price, product_description, product_gender, remaining_quantity) VALUES (?, ?, ?, ?, ?)",
      [
        product_name,
        product_price,
        product_description,
        product_gender,
        remaining_quantity,
      ]
    );

    const productId = result.insertId;

    // insert category relation
    await promiseCon.query(
      "INSERT INTO product_category (product_id, category_id) VALUES (?, ?)",
      [productId, category_id]
    );

    // insert image path
    if (imagePath) {
      await promiseCon.query(
        "INSERT INTO product_image (product_id, image_url) VALUES (?, ?)",
        [productId, imagePath]
      );
    }

    res.json({
      error: false,
      message: "Product added successfully",
      product_id: productId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: true, message: err.message });
  }
});

/*
Testing insert a User
  method : post
  URL: http://localhost:8080/user
  user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
  body: raw JSON
{
  "User": {
    "FName": "Krittanai",
    "LName": "Srisuwan",
    "Address": "123/45 ถนนพระราม 2 กรุงเทพฯ",
    "Age": 28,
    "Email": "krittanai.s@example.com",
    "Password": "Pass@1234",
    "Tel": "0812345678"
  }
},
{
  "User": {
    "FName": "Sudarat",
    "LName": "Thongdee",
    "Address": "56/78 หมู่บ้านสุขใจ เชียงใหม่",
    "Age": 34,
    "Email": "sudarat.t@example.com",
    "Password": "SecurePwd567",
    "Tel": "0898765432"
  }
}
*/

// insert User
router.post("/user", (req, res) => {
  const { FName, LName, Address, Age, Email, Password, Tel } = req.body.User;
  const Role_ID = 2; // default user

  const sql = `
    INSERT INTO User (FName, LName, Address, Age, Email, Password, Tel, Role_ID)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  if (!req.body.User) {
    return res
      .status(400)
      .json({ error: true, message: "Please insert user information" });
  }

  conn.query(
    sql,
    [FName, LName, Address, Age, Email, Password, Tel, Role_ID],
    (err, results) => {
      if (err)
        return res.status(500).json({ error: true, message: err.message });
      res.json({
        error: false,
        data: results.insertId,
        message: "New User created successfully",
      });
    }
  );
});

/*
Testing insert a Admin
  method : post
  URL: http://localhost:8080/user
  user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
  body: raw JSON
{
  "User": {
    "FName": "Naroueporn",
    "LName": "Charoenthawornnon",
    "Address": "999, Mahidol University, 73170",
    "Age": 19,
    "Email": "naroueporn.cha@student.mahidol.edu",
    "Password": "ict555",
    "Tel": "0856656134"
  }
},
{
  "User": {
    "FName": "Kanyapak",
    "LName": "Hemvilai",
    "Address": "999, Mahidol University, 73170",
    "Age": 19,
    "Email": "kanyapak.hem@student.mahidol.edu",
    "Password": "ict555",
    "Tel": "555555555"
  }
}
*/
router.post("/admin", (req, res) => {
  const { FName, LName, Address, Age, Email, Password, Tel } = req.body.User;
  const Role_ID = 1; // fix เป็น admin

  const sql = `
    INSERT INTO User (FName, LName, Address, Age, Email, Password, Tel, Role_ID)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  if (!req.body.User) {
    return res
      .status(400)
      .json({ error: true, message: "Please insert admin information" });
  }

  conn.query(
    sql,
    [FName, LName, Address, Age, Email, Password, Tel, Role_ID],
    (err, results) => {
      if (err)
        return res.status(500).json({ error: true, message: err.message });
      res.json({
        error: false,
        data: results.insertId, // DB จะคืนค่า User_ID ที่ auto increment
        message: "New Admin created successfully",
      });
    }
  );
});

/*
Testing delete a Product
  method : delete
  URL: http://localhost:8080/product
  user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
  body: raw JSON
  {
    "Product_ID": "5"
  },
  {
    "Product_ID": "10"
  }

  Expected Response:
  {
  "error": false,
  "data": 1,
  "message": "Product deleted successfully"
}

 */

// delete Product
router.delete("/product", requireJWTAuth, (req, res) => {
  const productID = req.body.Product_ID;

  if (!productID) {
    return res
      .status(400)
      .send({ error: true, message: "Please insert product id" });
  }

  // ลบ relation ใน product_category ก่อน
  const deleteCategorySql = "DELETE FROM product_category WHERE Product_ID = ?";
  conn.query(deleteCategorySql, [productID], (err) => {
    if (err) {
      return res.status(500).send({ error: true, message: err.message });
    }

    // ลบ relation ใน product_image
    const deleteImageSql = "DELETE FROM product_image WHERE Product_ID = ?";
    conn.query(deleteImageSql, [productID], (err) => {
      if (err) {
        return res.status(500).send({ error: true, message: err.message });
      }

      // ลบ product จริง
      const deleteProductSql = "DELETE FROM product WHERE Product_ID = ?";
      conn.query(deleteProductSql, [productID], (err, results) => {
        if (err) {
          return res.status(500).send({ error: true, message: err.message });
        }

        res.send({
          error: false,
          data: results.affectedRows,
          message: "Product deleted successfully",
        });
      });
    });
  });
});

/*
Testing delete a User
  method : delete
  URL: http://localhost:8080/user
  user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
  body: raw JSON
  {
    "User_ID": "500"
  },
  {
    "User_ID": "400"
  }
 */
// delete User
router.delete("/user", requireJWTAuth, (req, res) => {
  const userId = req.body.User_ID;

  // ลบจาก user_login ก่อน
  const deleteLoginSql = "DELETE FROM user_login WHERE User_ID = ?";
  conn.query(deleteLoginSql, [userId], (err) => {
    if (err) return res.status(500).json({ error: true, message: err.message });

    // ลบจาก user
    const deleteUserSql = "DELETE FROM User WHERE User_ID = ?";
    conn.query(deleteUserSql, [userId], (err2, results) => {
      if (err2)
        return res.status(500).json({ error: true, message: err2.message });

      res.json({
        error: false,
        data: results.affectedRows,
        message: "User deleted successfully",
      });
    });
  });
});

/*
Testing select all User
  method : get
  URL: http://localhost:8080/users/903
  user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
 */
// select User
router.get("/user/:id", requireJWTAuth, (req, res) => {
  const sql = `SELECT * FROM User WHERE User_ID = ?`;

  conn.query(sql, req.params.id, (err, results) => {
    if (err) return res.status(500).send({ error: true, message: err.message });
    if (results.length ===0) return res.send({ error: true, message: "User Not Found." });
    res.send({ error: false, data: results.length, message: "User retrieved" });
  });
});

// select Product
// Method: GET
// URL: http://localhost:8080/product/101
// Expected Response:
// {
//   "product_id": 101,
//   "product_name": "Sneakers รุ่น StreetFlex",
//   "product_price": 2590,
//   "product_description": "รองเท้าผ้าใบแฟชั่นสไตล์สตรีท น้ำหนักเบา",
//   "product_gender": "Unisex",
//   "remaining_quantity": 35,
//   "images": ["/public/images/products/1732100000000.jpg"],
//   "categories": [
//     { "category_id": 1, "category_name": "Shoes" }
//   ]
// }

router.get("/products/:id", async (req, res) => {
  try {
    const productId = req.params.id;
    const [rows] = await promiseCon.query(
      `
      SELECT 
          p.product_id,
          p.product_name,
          p.product_price,
          p.product_description,
          p.product_gender,
          p.remaining_quantity,
          pi.image_url,
          c.category_id,
          c.category_name
      FROM product p
      LEFT JOIN product_image pi 
          ON p.product_id = pi.product_id
      LEFT JOIN product_category pc
          ON p.product_id = pc.product_id
      LEFT JOIN category c
          ON pc.category_id = c.category_id
      WHERE p.product_id = ?;
    `,
      [productId]
    );

    // รวมรูปภาพเป็น array
    const product = {
      product_id: rows[0].product_id,
      product_name: rows[0].product_name,
      price: rows[0].product_price,
      gender: rows[0].product_gender,
      description: rows[0].product_description,
      remaining: rows[0].remaining_quantity,
      category: rows[0].category_id,
      images: rows.map((r) => r.image_url).filter((url) => url),
    };

    res.json(product);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// select all Users
//http://localhost:8080/users
//require header
// user : admin Cyrene
// Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4

router.get("/users", requireJWTAuth, (req, res) => {
  const sql = `
    SELECT User_ID AS id, FName AS name, LName AS lastname
    FROM User
    WHERE Role_ID = 1
  `;

  conn.query(sql, (err, results) => {
    if (err)
      return res.status(500).json({ success: false, message: err.message });

    res.json({ success: true, data: results });
  });
});

// select all category
// Method: PUT
//http://localhost:8080/category

router.get("/category", async (req, res) => {
  try {
    const [rows] = await promiseCon.query(`
      SELECT 
        c.category_id,
        c.category_name
      FROM category c;
    `);

    const categories = {};
    rows.forEach((row) => {
      if (!categories[row.category_id]) {
        categories[row.category_id] = {
          id: row.category_id,
          name: row.category_name,
        };
      }
    });
    res.json(Object.values(categories));
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// select category
// Method: PUT
//http://localhost:8080/category/1

router.get("/category/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await promiseCon.query(
      `
      SELECT 
          c.category_name,
          p.product_id,
          p.product_name,
          p.product_price,
          pi.image_url
      FROM Product p
      INNER JOIN Product_Image pi 
          ON p.product_id = pi.product_id
      INNER JOIN Product_category pc 
          ON p.product_id = pc.product_id
      INNER JOIN category c
          ON pc.category_id = c.category_id
      WHERE pc.category_id = ?;
    `,
      id
    );

    const products = {};
    rows.forEach((row) => {
      if (!products[row.product_id]) {
        products[row.product_id] = {
          category_name: row.category_name,
          product_id: row.product_id,
          product_name: row.product_name,
          price: row.product_price,
          images: [],
        };
      }
      if (row.image_url) {
        products[row.product_id].images.push(row.image_url);
      }
    });

    res.json(Object.values(products));
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// select all Products
// Method: PUT
// http://localhost:8080/products
router.get("/products", async (req, res) => {
  try {
    const [rows] = await promiseCon.query(`
    SELECT 
      p.product_id,
      p.product_name,
      p.product_price,
      p.product_description,
      p.Remaining_Quantity,
      pc.category_id,
      c.category_name,
      pi.image_url
    FROM product p
    LEFT JOIN product_category pc ON p.product_id = pc.product_id
    LEFT JOIN category c ON pc.category_id = c.category_id
    LEFT JOIN product_image pi ON p.product_id = pi.product_id;

    `);

    const products = {};
    rows.forEach((row) => {
      if (!products[row.product_id]) {
        products[row.product_id] = {
          product_id: row.product_id,
          product_name: row.product_name,
          price: row.product_price,
          description: row.product_description,
          category: row.category_id,
          remaining: row.Remaining_Quantity,
          images: [],
        };
      }
      if (row.image_url) {
        products[row.product_id].images.push(row.image_url);
      }
    });

    res.json(Object.values(products));
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

/*
Method: PUT
URL: http://localhost:8080/user
user : user777@yahoo.com
Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyNzc3QHlhaG9vLmNvbSIsInJvbGUiOjIsImlhdCI6MTc2MzczNjgyOTkzMn0.sz2boPuX8YtG5KcX3-lgcuRN8Cdp9jwgRMxqkL2W9Ww
Body: 
{
  "User": {
    "FName": "Aventerine",
    "LName": "TheBet",
    "Email": "Aventerine999@example.com",
    "Tel": "0615652466",
    "Address": "Bangkok, Thailand"
  }
}


Expected Response:
{
  "error": false,
  "message": "User updated successfully"
}

 */

// ------------------ UPDATE USER INFO ------------------ //
router.put("/user", requireJWTAuth, async (req, res) => {
  try {
    const userId = req.user.User_ID;
    const { FName, LName, Email, Tel, Address } = req.body.User;

    const [result] = await promiseCon.query(
      `UPDATE User 
       SET FName = ?, LName = ?, Email = ?, Tel = ?, Address = ?
       WHERE User_ID = ?`,
      [FName, LName, Email, Tel, Address, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: true, message: "No Data Changed" });
    }

    return res.json({
      error: false,
      message: "User updated successfully",
      data: { affectedRows: result.affectedRows }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: true, message: err.message });
  }
});

/*
Testing search a Product
  method : get
  URL: http://localhost:8080/search?category_id=1
*/ 
// advance search
router.get("/search", async (req, res) => {
  try {
    const { category_id, name, gender } = req.query;

    const conditions = [];
    const params = [];

    if (category_id)
      conditions.push("c.category_id = ?"), params.push(category_id);
    if (name)
      conditions.push("p.product_name LIKE ?"), params.push(`%${name}%`);
    if (gender) conditions.push("p.product_gender = ?"), params.push(gender);

    const whereClause = conditions.length
      ? "WHERE " + conditions.join(" AND ")
      : "";

    const query = `
  SELECT p.product_id, p.product_name, p.product_price, p.remaining_quantity, p.product_gender,
         c.category_name,
         pi.image_url
  FROM product p
  JOIN product_category pc ON p.product_id = pc.product_id
  JOIN category c ON pc.category_id = c.category_id
  LEFT JOIN product_image pi ON p.product_id = pi.product_id
  ${whereClause}
`;

    const [rows] = await promiseCon.execute(query, params);

    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

//Result :
// {
//   "product_id": 1,
//   "product_name": "กรอปรูปภาพอัดม้า 8 ตัว",
//   "product_price": 959,
//   "remaining_quantity": 50,
//   "gender": "unisex",
//   "category_name": "กรอบรูป"
// }


/*
  Testing update a Product
  method : put
  URL: http://localhost:8080/product
  user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
  body: raw JSON
 {
    "product_id": "55",
    "product_name": "Sneakers รุ่น StreetFlex",
    "product_price": 10000,
    "product_description": "รองเท้าผ้าใบแฟชั่นสไตล์สตรีท น้ำหนักเบา พื้นรองรับแรงกระแทก",
    "product_gender": "Unisex",
    "category_id": 2,
    "remaining_quantity": 50  
}

//Expected Response:
{
  "error": false,
  "message": "Product updated successfully",
  "product_id": 55
}

*/
// ------------------ UPDATE Product------------------ //
router.put(
  "/product",
  requireJWTAuth,
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        product_id,
        product_name,
        product_price,
        product_description,
        product_gender,
        remaining_quantity,
        category_id,
      } = req.body;

      if (!product_id) {
        return res
          .status(400)
          .json({ error: true, message: "Please insert product id" });
      }

      const imagePath = req.file
        ? `/public/images/products/${req.file.filename}`
        : null;

      // อัปเดตข้อมูลสินค้า
      const [result] = await promiseCon.query(
        `UPDATE product 
       SET product_name = ?, product_price = ?, product_description = ?, 
           product_gender = ?, remaining_quantity = ?
       WHERE product_id = ?`,
        [
          product_name,
          product_price,
          product_description,
          product_gender,
          remaining_quantity,
          product_id,
        ]
      );

      if (result.affectedRows === 0) {
        return res
          .status(404)
          .json({ error: true, message: "Not Found the Product" });
      }

      // อัปเดต category relation (ลบของเดิมก่อนแล้ว insert ใหม่)
      if (category_id) {
        await promiseCon.query(
          "DELETE FROM product_category WHERE product_id = ?",
          [product_id]
        );
        await promiseCon.query(
          "INSERT INTO product_category (product_id, category_id) VALUES (?, ?)",
          [product_id, category_id]
        );
      }

      // อัปเดตรูปภาพ (ถ้ามีไฟล์ใหม่)
      if (imagePath) {
        await promiseCon.query(
          "DELETE FROM product_image WHERE product_id = ?",
          [product_id]
        );
        await promiseCon.query(
          "INSERT INTO product_image (product_id, image_url) VALUES (?, ?)",
          [product_id, imagePath]
        );
      }

      res.json({
        error: false,
        message: "Product updated successfully",
        product_id: product_id,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: err.message });
    }
  }
);

/** 
Insert order
Method: POST
URL: http://localhost:8080/orders
Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3Mjg2NzU1NDF9.KNyvqP3aSKgqL-rJ1dWH3gj3VZ5ILOHl4oI9_h0n1vc
body raw : json
{
  "product_id": 3,
  "quantity": 2,
  "price": 299.99,
  "shipping_id": 1
}
Expected Response:
{
  "error": false,
  "message": "Order placed successfully"
}
*/
router.post("/orders", requireJWTAuth, async (req, res) => {
  const user_id = req.user.User_ID;
  const { product_id, quantity, price, shipping_id } = req.body;

  if (!product_id || !quantity || !price || !shipping_id) {
    return res.status(400).json({ error: true, message: "Missing order data" });
  }

  try {
    // 1) Insert order
    const [result] = await promiseCon.query(
      `INSERT INTO Orders 
       (Orders_Name, Orders_price, Orders_Quantity, Product_ID, Shipping_ID, User_ID) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        "Order for product " + product_id,
        price,
        quantity,
        product_id,
        shipping_id,
        user_id,
      ]
    );

    // 2) Update stock
    await promiseCon.query(
      `UPDATE product 
       SET remaining_quantity = remaining_quantity - ? 
       WHERE product_id = ? AND remaining_quantity >= ?`,
      [quantity, product_id, quantity]
    );

    res.json({
      error: false,
      message: "Order placed successfully",
      order_id: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: true, message: err.message });
  }
});

/*
Method: GET
URL: http://localhost:8080/me
user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
*/
// ------------------ GET USER INFO (ME) ------------------ //
router.get("/me", requireJWTAuth, (req, res) => {
  const userId = req.user.User_ID;

  const sql = `SELECT User_ID, FName, LName, Email, Tel, Address, Role_ID FROM User WHERE User_ID = ?`;

  conn.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).send({ error: true, message: err.message });
    if (results.length === 0) {
      return res.status(404).send({ error: true, message: "User not found" });
    }

    res.send({ error: false, data: results[0], message: "User retrieved" });
  });
});




/*
Method: GET
URL: http://localhost:8080/orders/me
user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4
Expected Response:
[
  {
    "Orders_ID": 101,
    "Orders_Name": "Order for product 55555",
    "Orders_price": 2590,
    "Orders_Quantity": 1,
    "Orders_datetime": "2025-11-21T08:30:00.000Z"
  }
]
*/
// ------------------ GET USER ORDERS ------------------ //
router.get("/orders/me", requireJWTAuth, async (req, res) => {
  try {
    const userId = req.user.User_ID;
    const [rows] = await promiseCon.query(
      `SELECT Orders_ID, Orders_Name, Orders_price, Orders_Quantity, Orders_datetime 
       FROM Orders WHERE User_ID = ? ORDER BY Orders_datetime DESC`,
      [userId]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: true, message: err.message });
  }
});

/*
Method: DELETE
URL: http://localhost:8080/orders/101
user : admin Cyrene
  Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pblBoaWxpYTkwM0BnbWFpbC5jb20iLCJyb2xlIjoxLCJpYXQiOjE3NjM3MzY0Nzc3MDl9.2SiTayVyKzpXJ09qpuQczYgsrbWsfmGXU0Ez_oEyQC4

Expected Response: 

{
  "error": false,
  "message": "Order deleted successfully"
}
*/
// ------------------ DELETE USER ORDER ------------------ //
router.delete("/orders/:id", requireJWTAuth, async (req, res) => {
  try {
    const userId = req.user.User_ID;
    const orderId = req.params.id;

    // ตรวจสอบว่า order นี้เป็นของ user จริง
    const [check] = await promiseCon.query(
      "SELECT * FROM Orders WHERE Orders_ID = ? AND User_ID = ?",
      [orderId, userId]
    );

    if (check.length === 0) {
      return res
        .status(403)
        .json({ error: true, message: "Unauthorized or order not found" });
    }

    const [result] = await promiseCon.query(
      "DELETE FROM Orders WHERE Orders_ID = ? AND User_ID = ?",
      [orderId, userId]
    );

    res.json({ error: false, message: "Order deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: true, message: err.message });
  }
});

// ------------------ START SERVER ------------------ //
app.listen(process.env.CLIENT_PORT, () => {
  console.log(`Backend server start at port ${process.env.CLIENT_PORT}`);
});
