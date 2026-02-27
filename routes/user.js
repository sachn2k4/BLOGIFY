const { Router } = require("express");
const User = require("../models/user");

const router = Router();

/* SIGN IN PAGE */
router.get("/signin", (req, res) => {
  res.render("signin", {
    error: null,
    user: req.session.user || null,
  });
});

/* SIGN UP PAGE */
router.get("/signup", (req, res) => {
  res.render("signup", {
    error: null,
    user: req.session.user || null,
  });
});

/* SIGN UP */
router.post("/signup", async (req, res) => {
  const { fullName, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render("signup", {
        error: "Email already exists",
        user: null,
      });
    }

    await User.create({ fullName, email, password });
    res.redirect("/user/signin");

  } catch (err) {
    res.render("signup", {
      error: "Signup failed",
      user: null,
    });
  }
});

/* SIGN IN */
router.post("/signin", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.matchPassword(email, password);

    // ✅ store minimal safe data in session
    req.session.user = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
    };

    res.redirect("/");
  } catch (err) {
    res.render("signin", {
      error: "Invalid email or password",
      user: null,
    });
  }
});

/* LOGOUT */
router.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

module.exports = router;
