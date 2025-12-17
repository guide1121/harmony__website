
# The Harmony By MU.

ร้านค้าทางการของมหาวิทยาลัยมหิดล ที่จำหน่ายสินค้าที่ระลึก และ เครื่องแบบนักศึกษาของมหาวิทยาลัยมหิดล


## Authors

- [กฤตนัย งามปัญจะ 6787004]()
- [ณภัทร โพธิ์เรือง 6787021 ]()
- [นฤภร เจริญถาวรนนท์ 6787046]()
- [กัญญาภัค เหมวิลัย 6787088]()

## Clone the project

Go to the project directory

```bash
  git clone https://github.com/MUICT-Class/681-projectphase2-681_section1_group3.git
```

## Project Directory
```
681-PROJECTPHASE2.../
├── 📂 .vscode/                
├── 🌐 public/                 
│
├── 📂 sec1_gr3_fe_src/        
│   ├── 📂 assets/
│   ├── 📂 html/
│   ├── 📂 js/
│   ├── 📂 node_modules/
│   ├── 🌐 public/
│   ├── 🔀 router/
│   ├── ⚙️ .env
│   ├── 📜 app.js              
│   ├── 🔒 package-lock.json
│   └── 📦 package.json
│
├── 📂 sec1_gr3_ws_src/        
│   ├── 📂 images/
│   ├── 📂 node_modules/
│   ├── 📂 src/ 
│   │    │
│   │    ├──📂 controller
│   |    ├──📂 db
│   |    ├──📂 middleware
│   |    ├──📂 routes   
|   |    └── 📜 app.js
|   |
│   ├── ⚙️ .env
│   ├── 🔒 package-lock.json
│   └── 📦 package.json
│
├── 🚫 .gitignore
├── 🗃️ harmony.sql             
├── 🔒 package-lock.json
├── 📦 package.json            
└── ℹ️ README.md
```

## Environment Variables

เพื่อที่จะทำให้โปรแกรมสามารถทำงานได้ อาจารย์ต้องใส่ .env file ตามตำแหน่ง ที่ระบุตามด้านบน

#### .env

```
#.env frontend template
#Port
PORT=8081

#Secret
SECRET =  "secret"

# Connectiontion to db
MYSQL_HOST = "localhost"
MYSQL_USERNAME = "root"
MYSQL_PASSWORD = "Aj_password"  
MYSQL_DATABASE = "harmony_db"
```
```
#.env backend template
#Port
CLIENT_PORT=8080

#Secret
SECRET =  "secret"

# Connectiontion to db
MYSQL_HOST = "localhost"
MYSQL_USERNAME = "root"
MYSQL_PASSWORD = "Aj_password"  
MYSQL_DATABASE = "harmony_db"
```

## Project Installation Packages
### Frontend
- dotenv
- express
- nodemon

#### ติดตั้งด้วยคำสั่ง:
```
  cd sec1_gr3_fe_src
  npm install
  npm install dotenv express nodemon
```

จากนั้นให้เพิ่มใน   "scripts"
```
  "scripts": {
      "start": "nodemon app.js"
}
```

### Dependencies in package.json 
```
 "dependencies": {
    "dotenv": "^17.2.3",
    "express": "^5.1.0",
    "nodemon": "^3.1.11"
  }
```

## Backend
- cors
- dotenv
- express 
- jwt-simple
- multer 
- mysql2
- nodemon
- passport
- passport-jwt

#### ติดตั้งด้วยคำสั่ง:
```
  cd sec1_gr3_ws_src
  npm install
  npm install cors dotenv express jwt-simple multer mysql2 nodemon passport passport-jwt

```
#### เพิ่มใน package.json:
```
"scripts": {
  "start": "nodemon app.js"
}
```
##

### Dependencies in package.json
``` 
 "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^17.2.3",
    "express": "^5.1.0",
    "jwt-simple": "^0.5.6",
    "multer": "^2.0.2",
    "mysql2": "^3.15.3",
    "nodemon": "^3.1.10",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1"
  }
```

##
## Running the Application

เปิด 2 terminal:

### Frontend
```bash
cd sec1_gr3_fe_src
npm start
```

### Backend
```bash
cd sec1_gr3_ws_src
npm start
```
##
## API Reference

#### Google Map API

| Parameter | Type     | Description                |
| :-------- | :------- | :------------------------- |
| `api_key` | `string` | AIzaSyCw9JTfMnn3oi25Ol-GOvrk-OgUE5akAeY |

สร้างแผนที่ Google Maps พร้อมปักหมุดและ InfoWindow แสดงตำแหน่ง "The Harmony by MU" ที่ศาลายา.
##
## 💻 Frontend Structure & Page Overview

โครงสร้างหน้าเว็บไซต์แบ่งออกเป็น 3 ส่วนหลัก ได้แก่ ส่วนการยืนยันตัวตน (Authentication), ส่วนสำหรับผู้ใช้งานทั่วไป (User Side), และส่วนสำหรับผู้ดูแลระบบ (Admin Side)

### 🔐 Authentication Pages

* **Sign In:**
    * หน้าสำหรับเข้าสู่ระบบ รองรับทั้ง **User** และ **Admin** ในหน้าเดียวกัน
    * **System Logic:**
        * ตรวจสอบ Email/Password กับฐานข้อมูล
        * หากเป็น **User** ➔ Redirect ไปยัง **Landing Page**
        * หากเป็น **Admin** ➔ Redirect ไปยัง **Admin Portal**

* **Sign Up:**
    * หน้าลงทะเบียนสำหรับ **User** เท่านั้น
    * **Requirement:** ต้องกรอกข้อมูลให้ครบทุกช่อง (ชื่อ, นามสกุล, ที่อยู่, เบอร์โทร, อายุ, รหัสผ่าน)
    * **Success Flow:** เมื่อสมัครสำเร็จ ➔ Redirect กลับไปหน้า **Login** เพื่อให้ผู้ใช้เข้าสู่ระบบด้วยบัญชีใหม่

---

### 🛒 User Side Pages

#### 🏠 Browsing & Navigation
* **Landing Page:** จุดเริ่มต้นของเว็บไซต์ แสดงหมวดหมู่สินค้าทั้งหมด 24 หมวดหมู่ และรายการสินค้าแนะนำ ผู้ใช้สามารถกด Login ที่มุมขวาบน หรือเลือกหมวดหมู่เพื่อดูสินค้าเฉพาะกลุ่มได้
* **Products Page:** แสดงรายการสินค้าทั้งหมด (All Products) ที่ดึงข้อมูล (Query) มาจากฐานข้อมูล
* **Our Team:** หน้าแสดงข้อมูลคณะผู้พัฒนาเว็บไซต์ (ชื่อ-สกุล, รูปภาพ, ช่องทางติดต่อ)

#### 🔍 Search System
* **Search Page:** ผู้ใช้สามารถค้นหาสินค้าได้ละเอียดขึ้นด้วย 3 เงื่อนไข:
    1.  ชื่อสินค้า (Keyword)
    2.  หมวดหมู่ (Category)
    3.  เพศของสินค้า (Gender)
* **Search Results:** แสดงผลลัพธ์สินค้าที่ตรงกับเงื่อนไขการค้นหา

#### 🛍️ Ordering Flow
* **Product Description:**
    * แสดงรายละเอียดและรูปภาพขนาดใหญ่ของสินค้า
    * ผู้ใช้สามารถระบุจำนวนและกด **Buy Now**
    * *Note:* ระบบจะป้องกันไม่ให้กดสั่งซื้อหากผู้ใช้ยังไม่ได้ Sign In
* **Checkout:**
    * หน้าสรุปรายการคำสั่งซื้อ (ชื่อสินค้า, จำนวน, ราคารวม)
    * เมื่อกดยืนยัน ระบบจะบันทึก Order ลงฐานข้อมูล และตัดสต็อกสินค้า
* **Checkout Success:**
    * หน้าแจ้งสถานะเมื่อการสั่งซื้อสำเร็จ แสดง **Order ID**
    * มีปุ่มสำหรับกลับสู่หน้า Landing Page

#### 👤 User Profile
* **My Account:**
    * (เข้าถึงได้เฉพาะผู้ที่ Login แล้ว)
    * ฟีเจอร์: แก้ไขข้อมูลส่วนตัว, ดูประวัติการสั่งซื้อ (Order History), และลบประวัติคำสั่งซื้อ

---

## 🖥️ Admin Portal Structure & Workflow

ส่วนจัดการระบบสำหรับผู้ดูแลระบบ (Admin) ถูกออกแบบมาให้จัดการข้อมูลสินค้าและผู้ใช้งาน (Admin Account) ได้อย่างมีประสิทธิภาพ โดยมีการแบ่งการทำงานดังนี้:

### 1. 🏠 Admin Dashboard (หน้าเริ่มต้น)
เป็นจุดศูนย์กลางหลังจาก Admin ทำการ Login สำเร็จ โดยจะมีเมนูหลักให้เลือก 2 เส้นทาง:
* **Product Management:** สำหรับจัดการคลังสินค้า
* **User Management:** สำหรับจัดการบัญชีผู้ดูแลระบบ

---

### 2. 📦 Product Management (จัดการสินค้า)
Admin สามารถค้นหา เพิ่ม แก้ไข และลบสินค้าได้ โดยระบบใช้ **Multer** ในการจัดการไฟล์รูปภาพ

#### 📋 หน้าจัดการสินค้า (Main View)
* **Features:** แสดงรายการสินค้าทั้งหมด, ระบบค้นหาสินค้า (Search), ปุ่มลบสินค้า
* **Actions:**
    * คลิกปุ่ม `Add Product` ➔ Redirect ไปยังหน้า **Product Add**
    * คลิกปุ่ม `Edit` ที่รายการสินค้า ➔ Redirect ไปยังหน้า **Product Edit**

#### ➕ Product Add (เพิ่มสินค้า)
* **Process:** Admin กรอกรายละเอียดสินค้าและเลือกไฟล์รูปภาพ
* **Image Handling:** Middleware `Multer` จะทำการ:
    1.  รับไฟล์รูปภาพจาก Form Data
    2.  ตั้งชื่อไฟล์ใหม่ (Timestamp) และบันทึกลง Server (`/public/images/products/`)
    3.  ส่ง Path ของไฟล์ไปบันทึกใน Database

#### ✏️ Product Edit (แก้ไขสินค้า)
* **Process:** ดึงข้อมูลเดิมมาแสดง Admin สามารถแก้ไขข้อความหรืออัปโหลดรูปใหม่ได้
* **Image Logic:** หากมีการอัปโหลดรูปใหม่ `Multer` จะบันทึกไฟล์ใหม่และ Database จะอัปเดต Path รูปภาพ (Logic การลบรูปเก่าอาจถูกจัดการเพิ่มใน Backend)

---

### 3. 👥 User Management (จัดการผู้ดูแลระบบ)
Admin สามารถจัดการสิทธิ์และบัญชีของ Admin คนอื่นๆ ได้

#### 📋 หน้าจัดการผู้ใช้ (Main View)
* **Features:** แสดงรายชื่อ Admin ทั้งหมดในระบบ
* **Actions:**
    * คลิกปุ่ม `Add Admin` ➔ Redirect ไปยังหน้า **Add Admin**
    * คลิกปุ่ม `Edit` ที่รายชื่อ ➔ Redirect ไปยังหน้า **Admin Account Edit**
    * ปุ่ม `Delete` สำหรับลบบัญชี

#### ➕ Add Admin (เพิ่มผู้ดูแล)
* ฟอร์มสำหรับสร้างบัญชี Admin ใหม่ (กำหนด Role เป็น Admin โดยอัตโนมัติ)

#### ✏️ Admin Account Edit (แก้ไขข้อมูล)
* ฟอร์มสำหรับแก้ไขรายละเอียดส่วนตัวของ Admin (ชื่อ, นามสกุล, เบอร์โทร, ที่อยู่)


## 📸 Image Upload Management (Multer)

ในโปรเจกต์ Harmony เราใช้ **Multer** ซึ่งเป็น Middleware สำหรับ Node.js ในการจัดการการอัปโหลดไฟล์ โดยเฉพาะไฟล์ประเภท `multipart/form-data` (รูปภาพ) ซึ่งเป็นรูปแบบที่ `body-parser` ปกติไม่สามารถอ่านค่าได้

### 🎯 วัตถุประสงค์การใช้งาน
* **Image Upload:** ใช้อัปโหลดรูปภาพสินค้าจากฝั่ง Admin
* **Storage Management:** จัดเก็บไฟล์ลงในโฟลเดอร์ Public ของฝั่ง Frontend โดยตรง (`../sec1_gr3_fe_src/public/images/products/`) เพื่อให้เรียกแสดงผลได้ทันที
* **Database Link:** เชื่อมโยง Path ของไฟล์ที่ถูกเก็บ เข้ากับข้อมูลสินค้าใน MySQL

---

### 🔄 Workflow การทำงาน
กระบวนการทำงานเมื่อมีการเพิ่มหรือแก้ไขสินค้าที่มีรูปภาพ:

1.  **Client Action:** ผู้ใช้ (Admin) กรอกข้อมูลและเลือกรูปภาพผ่านหน้าเว็บ Browser จะส่ง Request แบบ `multipart/form-data`
2.  **Multer Processing:**
    * Middleware ตรวจจับ Field ที่ชื่อว่า `"image"`
    * ทำการเปลี่ยนชื่อไฟล์ (Rename) โดยใช้ Timestamp (`Date.now()`) เพื่อป้องกันชื่อซ้ำ
    * บันทึกไฟล์ลงใน Server ตาม Path ที่กำหนด
3.  **Database Recording:** Backend นำชื่อไฟล์หรือ Path ที่ได้จาก Multer ไปบันทึกลงในตาราง `product_image`

---

### ⚙️ การตั้งค่า (Configuration)

การตั้งค่า Storage Engine เพื่อกำหนดปลายทางและรูปแบบชื่อไฟล์:

```javascript
const multer = require("multer");
const path = require("path");

// กำหนดที่เก็บไฟล์ (Storage Configuration)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // บันทึกไฟล์ไปที่โฟลเดอร์ images ของโปรเจกต์ Frontend
    cb(null, "../sec1_gr3_fe_src/public/images/products/");
  },
  filename: (req, file, cb) => {
    // ตั้งชื่อไฟล์ใหม่: Timestamp + นามสกุลไฟล์เดิม (เช่น 173219999.jpg)
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// สร้าง Instance สำหรับเรียกใช้งาน
const upload = multer({ storage: storage });

```

🚀 ตัวอย่างการใช้งาน (Implementation)
การนำไปใช้ใน Route เพิ่มสินค้า (POST /product):

```js
// ใช้ middleware upload.single("image") เพื่อรับไฟล์ 1 ไฟล์
router.post("/product", requireJWTAuth, upload.single("image"), async (req, res) => {
  try {
    const {
      product_name,
      product_price,
      product_description,
      product_gender,
      category_id,
      remaining_quantity,
    } = req.body;

    // 1. ตรวจสอบและสร้าง Path สำหรับบันทึกใน DB
    const imagePath = req.file
      ? `/public/images/products/${req.file.filename}`
      : null;

    // 2. Insert ข้อมูลสินค้าลงตาราง Product
    const [result] = await promiseCon.query(
      "INSERT INTO product (product_name, product_price, product_description, product_gender, remaining_quantity) VALUES (?, ?, ?, ?, ?)",
      [product_name, product_price, product_description, product_gender, remaining_quantity]
    );

    const productId = result.insertId;

    // 3. Insert ความสัมพันธ์หมวดหมู่
    await promiseCon.query(
      "INSERT INTO product_category (product_id, category_id) VALUES (?, ?)",
      [productId, category_id]
    );

    // 4. Insert รูปภาพ (ถ้ามีการอัปโหลด)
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
```

## 🔑 Key Components
| คำสั่ง / ตัวแปร | คำอธิบาย   
| :-------- | :------- | 
| `upload.single("image")` | Middleware สำหรับรับไฟล์เพียง 1 ไฟล์ โดย Client ต้องส่งมาใน field name ชื่อ "image" | 
| `req.file` | Object ที่ Multer สร้างขึ้น เก็บรายละเอียดไฟล์ เช่น filename, path, mimetype | 
| `req.body` | ข้อมูล Text อื่นๆ ที่ส่งมาพร้อมกับรูป (เช่น ชื่อสินค้า, ราคา)| 
| `imagePath` | Logic ในโค้ดสำหรับแปลงข้อมูลไฟล์ให้เป็น String Path เพื่อเก็บใน Database| 



---
## 🔐 ระบบ Authentication (JWT)

โปรเจกต์นี้ใช้ **JSON Web Token (JWT)** ในการยืนยันตัวตนแบบ Stateless โดยใช้ไลบรารี `passport-jwt` และ `jwt-simple` มีหลักการทำงานดังนี้:

### 1. กระบวนการขอ Token (Login)
เมื่อผู้ใช้งานทำการ Login ผ่าน Endpoint `/login`:
1. ระบบจะตรวจสอบ Email และ Password กับฐานข้อมูล
2. หากข้อมูลถูกต้อง ระบบจะสร้าง **Payload** ดังนี้:
   ```json
   {
     "sub": "user_email@example.com",  // อีเมลผู้ใช้งาน (ใช้ระบุตัวตน)
     "role": 1,                        // สิทธิ์ (1=Admin, 2=User)
     "iat": 1732190000                 // เวลาที่สร้าง Token (Timestamp)
   }
   ```

3. นำ Payload ไปเข้ารหัส (Sign) ด้วย Secret Key และส่งกลับไปให้ Client ในรูปแบบ token

### 2. การใช้งาน (Protected Routes)
ใน Endpoint ที่ต้องการสิทธิ์เข้าถึง (เช่น เพิ่มสินค้า, ดูข้อมูลส่วนตัว) Client จำเป็นต้องแนบ Token มาใน Header ของ Request:

| Key | Value     |
| :-------- | :------- |
| `Authorization` | `Your_Token_String_Here` |

*(หมายเหตุ: ในโค้ดนี้ใช้ ExtractJwt.fromHeader("authorization") ดังนั้นไม่ต้องใส่คำว่า Bearer นำหน้า)*


### 3. กระบวนการตรวจสอบ (Strategy & Verification)
เมื่อ Request เข้ามาที่ Server ผ่าน Middleware requireJWTAuth:

  1. ระบบจะถอดรหัส Token ด้วย Secret Key เพื่อดูข้อมูล Payload

2. Double Check Strategy: ระบบจะนำ Email (payload.sub) ไป Query ตรวจสอบในฐานข้อมูลอีกครั้ง เพื่อยืนยันว่า User คนนี้ยังมีตัวตนอยู่จริงและยังไม่ถูกลบออกจากระบบ

3. หากตรวจสอบผ่าน ข้อมูล User จะถูกแนบไปกับตัวแปร req.user เพื่อให้ Controller ใช้งานต่อได้
