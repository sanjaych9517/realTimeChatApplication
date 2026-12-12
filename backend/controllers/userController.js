import { User } from "../model/userModel.js";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";

const isProduction = process.env.NODE_ENV === "production";

const getCookieOptions = () => ({
  maxAge: 7 * 24 * 60 * 60 * 1000,
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
});

export const register = async (req, res) => {
  try {
    const { fullName, userName, password, conformPassword, gender } = req.body;
    if (!fullName || !userName || !password || !conformPassword || !gender) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }
    if (password !== conformPassword) {
      return res.status(400).json({
        message: "Password don't match",
        success: false,
      });
    }

    const existingUser = await User.findOne({ userName });
    if (existingUser) {
      return res.status(400).json({
        message: "Username already exists",
        success: false,
      });
    }

    const hashPassword = await bcryptjs.hash(password, 10);

    await User.create({
      fullName,
      userName,
      password: hashPassword,
      profilePhoto:
        gender === "male"
          ? "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSyGEEw05JC04hBIqjVUi0Rkc0W4NFpWPGKNDKfy2BaVjXu1C53gaSo8GE&s=10"
          : "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS0-NtsIcrPIlshQPzorEcktiR-_R98Q2WdADu6QONXhh8oKoaQrPwLCUog&s=10",
      gender,
    });

    return res.status(201).json({
      message: "Account created successfully",
      success: true,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      message: error.message || "Internal server error",
      success: false,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { userName, password } = req.body;
    if (!userName || !password) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    const user = await User.findOne({ userName });
    if (!user) {
      return res.status(400).json({
        message: "Incorrect userName or password",
        success: false,
      });
    }

    const isPasswordMatch = await bcryptjs.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(400).json({
        message: "Incorrect userName or password",
        success: false,
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "7d",
    });

    return res
      .status(200)
      .cookie("token", token, getCookieOptions())
      .json({
        message: "Login successful",
        success: true,
        token, // <-- Yeh line add karo
        user: {
          _id: user._id,
          userName: user.userName,
          fullName: user.fullName,
          profilePhoto: user.profilePhoto,
        },
      });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

export const logout = (req, res) => {
  try {
    return res
      .status(200)
      .cookie("token", "", {
        maxAge: 0,
        httpOnly: true,
        sameSite: isProduction ? "none" : "lax",
        secure: isProduction,
      })
      .json({
        message: "Logout successfully",
        success: true,
      });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

export const getOtherUsers = async (req, res) => {
  try {
    const loggedInUserId = req.id;
    const otherUsers = await User.find({
      _id: { $ne: loggedInUserId },
    }).select("-password");
    return res.status(200).json(otherUsers);
  } catch (error) {
    console.error("Get other users error:", error);
    return res.status(500).json({
      message: "Failed to fetch users",
      success: false,
    });
  }
};
