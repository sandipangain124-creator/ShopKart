const fs = require("fs");
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
  ca: fs.readFileSync(path.join(__dirname, "isrgrootx1.pem"))
}
});
db.connect((err) => {
  if (err) {
    console.error("MySQL connection failed:", err.message);
    return;
  }

  console.log("Connected to MySQL successfully!");
});

// Test route
app.get("/", (req, res) => {
  res.send("ShopKart backend is running!");
});

// GET: Fetch and filter products
app.get("/api/products", (req, res) => {
  const { search, category } = req.query;

  let sql = "SELECT * FROM products WHERE 1=1";
  let values = [];

  if (search) {
    sql += " AND name LIKE ?";
    values.push(`%${search}%`);
  }

  if (category && category !== "All") {
    sql += " AND category = ?";
    values.push(category);
  }

  db.query(sql, values, (err, results) => {
    if (err) {
      console.error("Error fetching products:", err);

      return res.status(500).json({
        message: "Failed to fetch products",
      });
    }

    res.json(results);
  });
});

// POST: Add a new product
app.post("/api/products", (req, res) => {
  const {
    name,
    price,
    category,
    rating,
    image,
    description,
  } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({
      message: "Name, price and category are required",
    });
  }

  const sql = `
    INSERT INTO products
    (name, price, category, rating, image, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  const values = [
    name,
    price,
    category,
    rating || 0,
    image || "",
    description || "",
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("Error adding product:", err);

      return res.status(500).json({
        message: "Failed to add product",
      });
    }

    res.status(201).json({
      message: "Product added successfully!",
      productId: result.insertId,
    });
  });
});

// PUT: Update an existing product
app.put("/api/products/:id", authenticateToken, authorizeAdmin, (req, res)  => {
  const { id } = req.params;

  const {
    name,
    price,
    category,
    rating,
    image,
    description,
  } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({
      message: "Name, price and category are required",
    });
  }

  const sql = `
    UPDATE products
    SET name = ?,
        price = ?,
        category = ?,
        rating = ?,
        image = ?,
        description = ?
    WHERE id = ?
  `;

  const values = [
    name,
    price,
    category,
    rating || 0,
    image || "",
    description || "",
    id,
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("Error updating product:", err);

      return res.status(500).json({
        message: "Failed to update product",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      message: "Product updated successfully!",
    });
  });
});


// DELETE: Delete a product
app.delete("/api/products/:id", authenticateToken, authorizeAdmin, (req, res)  => {
  const { id } = req.params;

  const sql = "DELETE FROM products WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error deleting product:", err);

      return res.status(500).json({
        message: "Failed to delete product",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.json({
      message: "Product deleted successfully!",
    });
  });
});

 // AUTHENTICATION MIDDLEWARE
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Access denied. Token required.",
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        message: "Invalid or expired token",
      });
    }

    req.user = user;
    next();
  });
}

// ADMIN AUTHORIZATION MIDDLEWARE
function authorizeAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin privileges required.",
    });
  }

  next();
}

// USER REGISTRATION API
app.post("/api/products", authenticateToken, authorizeAdmin, (req, res)  => {
  // Your existing registration code stays here
});

// USER REGISTRATION API
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check whether email already exists
    db.query(
      "SELECT id FROM users WHERE email = ?",
      [cleanEmail],
      async (err, results) => {
        if (err) {
          console.error(err);
          return res.status(500).json({
            message: "Database error",
          });
        }

        if (results.length > 0) {
          return res.status(409).json({
            message: "Email already registered",
          });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save user in database
        db.query(
          "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
          [name.trim(), cleanEmail, hashedPassword],
          (err, result) => {
            if (err) {
              console.error(err);
              return res.status(500).json({
                message: "Registration failed",
              });
            }

            res.status(201).json({
              message: "Registration successful!",
              userId: result.insertId,
            });
          }
        );
      }
    );
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

 // USER LOGIN API
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  const cleanEmail = email.trim().toLowerCase();

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [cleanEmail],
    async (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          message: "Database error",
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          message: "Invalid email or password",
        });
      }

      const user = results[0];

      try {
        const isMatch = await bcrypt.compare(
          password,
          user.password
        );

        if (!isMatch) {
          return res.status(401).json({
            message: "Invalid email or password",
          });
        }

        const token = jwt.sign(
          {
            id: user.id,
            email: user.email,
            role: user.role,
          },
          process.env.JWT_SECRET,
          { expiresIn: "1d" }
        );

        res.json({
          message: "Login successful!",
          token,
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        });
      } catch (error) {
        console.error(error);
        res.status(500).json({
          message: "Login failed",
        });
      }
    }
  );
});



app.post("/api/orders", authenticateToken, (req, res) => {
  const { items } = req.body;
  const userId = req.user.id;

  if (!items || items.length === 0) {
    return res.status(400).json({
      message: "Your cart is empty"
    });
  }

  const productIds = items.map(item => item.product_id);

  if (items.some(item =>
    !Number.isInteger(Number(item.product_id)) ||
    !Number.isInteger(Number(item.quantity)) ||
    Number(item.quantity) <= 0
  )) {
    return res.status(400).json({
      message: "Invalid order items"
    });
  }

  const placeholders = productIds.map(() => "?").join(",");

  db.query(
    `SELECT id, name, price FROM products WHERE id IN (${placeholders})`,
    productIds,
    (err, products) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }

      if (products.length !== items.length) {
        return res.status(400).json({
          message: "Some products are unavailable"
        });
      }

      let total = 0;

      const orderItems = items.map(item => {
        const product = products.find(
          p => p.id === Number(item.product_id)
        );

        const quantity = Number(item.quantity);
        const price = Number(product.price);

        total += price * quantity;

        return [
          product.id,
          product.name,
          price,
          quantity
        ];
      });

      db.beginTransaction(err => {
        if (err) {
          return res.status(500).json({
            message: "Could not start order"
          });
        }

        db.query(
          "INSERT INTO orders (user_id, total_amount) VALUES (?, ?)",
          [userId, total],
          (err, result) => {
            if (err) {
              return db.rollback(() => {
                res.status(500).json({
                  message: "Could not place order"
                });
              });
            }

            const orderId = result.insertId;

            const values = orderItems.map(item => [
              orderId,
              ...item
            ]);

            db.query(
              `INSERT INTO order_items
              (order_id, product_id, product_name, price, quantity)
              VALUES ?`,
              [values],
              err => {
                if (err) {
                  return db.rollback(() => {
                    res.status(500).json({
                      message: "Could not save order items"
                    });
                  });
                }

                db.commit(err => {
                  if (err) {
                    return db.rollback(() => {
                      res.status(500).json({
                        message: "Could not complete order"
                      });
                    });
                  }

                  res.status(201).json({
                    message: "Order placed successfully!",
                    orderId
                  });
                });
              }
            );
          }
        );
      });
    }
  );
});

app.get("/api/orders", authenticateToken, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT
      o.id AS order_id,
      o.total_amount,
      o.status,
      o.order_date,
      oi.product_name,
      oi.price,
      oi.quantity
    FROM orders o
    LEFT JOIN order_items oi
    ON o.id = oi.order_id
    WHERE o.user_id = ?
    ORDER BY o.order_date DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Could not fetch order history"
      });
    }

    res.json(results);
  });
});

app.put("/api/orders/:id/cancel", authenticateToken, (req, res) => {
  const orderId = req.params.id;
  const userId = req.user.id;

  const sql = `
    UPDATE orders
    SET status = 'Cancelled'
    WHERE id = ?
    AND user_id = ?
    AND status = 'Placed'
  `;

  db.query(sql, [orderId, userId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Could not cancel order"
      });
    }

    if (result.affectedRows === 0) {
      return res.status(400).json({
        message: "Order cannot be cancelled"
      });
    }

    res.json({
      message: "Order cancelled successfully!"
    });
  });
});


// Start server
const PORT = process.env.PORT || 5000;



app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
