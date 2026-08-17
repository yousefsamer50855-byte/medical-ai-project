const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = require("../config/database");


// =====================================
// REGISTER
// =====================================

const register = async (req, res) => {

  try {

    const {
      name,
      email,
      password,
      role
    } = req.body;


    // -------------------------------
    // Validate required fields
    // -------------------------------

    if (!name || !email || !password) {

      return res.status(400).json({
        success: false,
        message: "Name, email and password are required."
      });

    }


    // -------------------------------
    // Check if email already exists
    // -------------------------------

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );


    if (existingUser.rows.length > 0) {

      return res.status(409).json({
        success: false,
        message: "Email already registered."
      });

    }


    // -------------------------------
    // Hash password
    // -------------------------------

    const hashedPassword = await bcrypt.hash(password, 10);


    // -------------------------------
    // Create user
    // -------------------------------

    const result = await pool.query(
      `
      INSERT INTO users
      (name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, email, role, created_at
      `,
      [
        name,
        email,
        hashedPassword,
        role || "doctor"
      ]
    );


    const user = result.rows[0];


    // -------------------------------
    // Create JWT
    // -------------------------------

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
      }
    );


    // -------------------------------
    // Response
    // -------------------------------

    res.status(201).json({

      success: true,

      message: "User registered successfully.",

      token,

      user

    });


  } catch (error) {

    console.error("Register error:", error);

    res.status(500).json({

      success: false,

      message: "Server error during registration."

    });

  }

};


// =====================================
// LOGIN
// =====================================

const login = async (req, res) => {

  try {

    const {
      email,
      password
    } = req.body;


    // -------------------------------
    // Validate
    // -------------------------------

    if (!email || !password) {

      return res.status(400).json({

        success: false,

        message: "Email and password are required."

      });

    }


    // -------------------------------
    // Find user
    // -------------------------------

    const result = await pool.query(

      "SELECT * FROM users WHERE email = $1",

      [email]

    );


    if (result.rows.length === 0) {

      return res.status(401).json({

        success: false,

        message: "Invalid email or password."

      });

    }


    const user = result.rows[0];


    // -------------------------------
    // Compare password
    // -------------------------------

    const passwordMatch = await bcrypt.compare(

      password,

      user.password

    );


    if (!passwordMatch) {

      return res.status(401).json({

        success: false,

        message: "Invalid email or password."

      });

    }


    // -------------------------------
    // Create JWT
    // -------------------------------

    const token = jwt.sign(

      {
        id: user.id,
        email: user.email,
        role: user.role
      },

      process.env.JWT_SECRET,

      {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
      }

    );


    // -------------------------------
    // Remove password from response
    // -------------------------------

    delete user.password;


    // -------------------------------
    // Response
    // -------------------------------

    res.json({

      success: true,

      message: "Login successful.",

      token,

      user

    });


  } catch (error) {

    console.error("Login error:", error);

    res.status(500).json({

      success: false,

      message: "Server error during login."

    });

  }

};


module.exports = {

  register,

  login

};