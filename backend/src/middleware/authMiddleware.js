const jwt = require("jsonwebtoken");


// =====================================
// AUTHENTICATION MIDDLEWARE
// =====================================

const authenticate = (req, res, next) => {

  try {

    // Get Authorization Header
    const authHeader = req.headers.authorization;


    // Check if token exists
    if (!authHeader) {

      return res.status(401).json({

        success: false,

        message: "Access denied. No token provided."

      });

    }


    // Check Bearer format

    if (!authHeader.startsWith("Bearer ")) {

      return res.status(401).json({

        success: false,

        message: "Invalid authorization format."

      });

    }


    // Extract token

    const token = authHeader.split(" ")[1];


    // Verify token

    const decoded = jwt.verify(

      token,

      process.env.JWT_SECRET

    );


    // Store user data in request

    req.user = decoded;


    // Continue to next middleware/controller

    next();


  } catch (error) {

    console.error("Authentication error:", error.message);


    return res.status(401).json({

      success: false,

      message: "Invalid or expired token."

    });

  }

};


module.exports = authenticate;