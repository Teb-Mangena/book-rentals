import validator from "validator";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import { genToken } from "../config/genToken.js";

export const loginUser = async (req, res) => {
  const { email, password, pushToken } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "All fields must be filled" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Incorrect credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ message: "Incorrect credentials" });
    }

    // Update token & ensure no other user account holds this device token
    if (pushToken) {
      await User.updateMany(
        { expoPushToken: pushToken, _id: { $ne: user._id } },
        { expoPushToken: null },
      );
      user.expoPushToken = pushToken;
      await user.save();
    }

    const token = genToken(res, user._id);

    res.status(200).json({
      message: "User logged in successfully",
      user,
      token,
    });
  } catch (error) {
    console.log("Error in loginUser", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const signupUser = async (req, res) => {
  const { name, surname, email, password, pushToken } = req.body;

  try {
    if (!name || !surname || !email || !password) {
      return res.status(400).json({ message: "All fields must be filled" });
    }
    if (!validator.isEmail(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }
    if (!validator.isStrongPassword(password)) {
      return res.status(400).json({ message: "Password is not strong enough" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    // Ensure no other account retains this push token
    if (pushToken) {
      await User.updateMany(
        { expoPushToken: pushToken },
        { expoPushToken: null },
      );
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      name,
      surname,
      email,
      password: hashedPassword,
      expoPushToken: pushToken || null,
    });

    const token = genToken(res, user._id);
    await user.save();

    res.status(201).json({
      message: "Account registered successfully",
      user,
      token,
    });
  } catch (error) {
    console.log("Error in signupUser", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const logoutUser = async (req, res) => {
  try {
    // Clear token from database on logout
    if (req.user?._id) {
      await User.findByIdAndUpdate(req.user._id, { expoPushToken: null });
    }

    res.cookie("token", "", { maxAge: 0 });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.log("Error in logoutUser", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const checkAuth = async (req, res) => {
  try {
    res.status(200).json({
      message: "user is logged in",
      user: req.user,
    });
  } catch (error) {
    console.log("Error in checkAuth", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
