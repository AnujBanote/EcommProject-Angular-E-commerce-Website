# EcommProject — Angular E-commerce Website

This is a **full-featured E-commerce web application** built using **Angular** for the frontend and **Node.js/JSON Server (mock API)** for backend services. The project allows **users to browse products, add to cart, checkout orders**, and **sellers to manage product listings**.

---

## 🌐 Live Development Server

To start the application locally, run:

```bash
ng serve
 
Navigate to http://localhost:4200/ in your browser.
The app will auto-reload whenever you modify files.

---

🚀 Features Overview
User Features:
🛒 Product Browsing & Searching

📄 Product Details with Add to Cart & Buy Now

🛍️ Cart Management (Add/Remove Items)

💳 Checkout Page with Billing Form

📜 Order History View

🔐 User Authentication (Login/Register)

Seller Features:
✏️ Seller Login/Register

🏪 Seller Dashboard to Manage Products

➕ Add New Products

🛠️ Update/Delete Existing Products

---

🛠️ Tech Stack Used
Layer	Technology
Frontend	Angular 19.x
Backend (Mock API)	Node.js + JSON Server
Styling	CSS3
Routing	Angular Router
HTTP Requests	Angular HttpClient

---

🏗️ Project Structure
src/
  app/
    services/        <-- API and business logic (ProductService, AuthService)
    components/      <-- Reusable components (header, footer, product-card)
    pages/           <-- Main pages (Home, ProductDetails, CartPage, Checkout, SellerHome)
  assets/            <-- Static assets like images
  environments/      <-- Environment configurations

---

⚙️ Development Commands

Start Development Server:
 ng serve

Code Scaffolding:
Generate a new component:
 ng generate component component-name
 
For all schematics: 
 ng generate --help

Build for Production:
 ng build

Run Unit Tests (Karma):
 ng test


---


🖼️ Adding Screenshots to README

![Homepage Carousel](/screenshots/addprod.png)
![Homepage Trendy Products](screenshots/trendy.png)
![Responsive SearchBox on Navbar](screenshots/Nav.png)
![Product Info](screenshots/prodinfo.png)
![Add Product](screenshots/addprod.png)
![Product List](screenshots/productlist.png)
![User Login](screenshots/userlogin.png)
![Cart Summary](screenshots/cartsummary.png)
![Orders](screenshots/orderHistory.png)

---

🌍 Backend API (Mock)
This project uses JSON Server for backend simulation.

Start JSON Server:
npx json-server --watch db.json --port 3000

Ensure your db.json contains:
products
users
cart
orders

---

👨‍💻 Author
Anuj Banote

 
