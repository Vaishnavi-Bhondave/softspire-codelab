const bcrypt = require("bcryptjs");
const db = require("../config/db");

// REGISTER
exports.register = (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({
      success: false,
      message: "All Fields Required",
    });
  }

  const checkEmail = "SELECT * FROM users WHERE email = ?";

  db.query(checkEmail, [email], async (err, result) => {
    if (result.length > 0) {
      return res.json({
        success: false,
        message: "Email Already Registered",
      });
    }

    // STEP 1: Encrypt password
    const bcrypt = require("bcryptjs");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // STEP 2: Save hashed password
    const sql =
      "INSERT INTO users(name, email, password) VALUES (?, ?, ?)";

    db.query(sql, [name, email, hashedPassword], (err) => {
      if (err) {
        return res.json({
          success: false,
          message: "Registration Failed",
        });
      }

      res.json({
        success: true,
        message: "Registration Successful",
      });
    });
  });
};

// LOGIN
exports.login = (req, res) => {

  console.log("LOGIN CONTROLLER HIT");
  console.log(req.body);

  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({
      success: false,
      message: "All Fields Required",
    });
  }

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, result) => {
    if (err || result.length === 0) {
      return res.json({
        success: false,
        message: "Invalid Email or Password",
      });
    }

    const user = result[0];

    // STEP 1: compare password
    const bcrypt = require("bcryptjs");
    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      res.json({
        success: true,
        message: "Login Successful",
      });
    } else {
      res.json({
        success: false,
        message: "Invalid Email or Password",
      });
    }
  });
};