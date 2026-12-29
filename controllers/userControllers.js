const User = require("../models/User");
const admin = require("../config/firebaseAdmin");
const { request } = require("express");
module.exports = {
  createUser: async (req, res) => {
    try {
      const { firebaseUId, name, username, email, phone, address, location } =
        req.body;

      // validation
      if (!firebaseUId || !username || !email) {
        return res.status(400).json({
          success: false,
          message: "Required fields are missing",
        });
      }

      // check existing user
      const existingUser = await User.findOne({
        $or: [{ email }, { username }, { firebaseUId }],
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "User already exists",
        });
      }

      let profileImage = [];

      if (req.files && req.files.length > 0) {
        profileImage = req.files.map((file) => file.path);
      }

      // create user
      const newUser = new User({
        firebaseUId,
        name,
        username,
        email,
        profileImage,
        phone,
        address,
        location,
      });

      const savedUser = await newUser.save();

      res.status(201).json({
        success: true,
        message: "User created successfully",
        data: savedUser,
      });
    } catch (error) {
      console.log("CREATE USER ERROR:", error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  },
  getAllUsers: async (req, res) => {
    try {
      const users = await User.find().sort({ createdAt: -1 });

      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          message: "user Not Found.",
        });
      }

      res.status(200).json({
        success: true,
        results: users.length,
        data: users,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  // GET CURRENT LOGGED-IN USER
  getCurrentUser: async (req, res) => {
    try {
      const user = await User.findOne({ firebaseUId: req.user.uid });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const { password, __v, createdAt, updatedAt, ...userData } = user._doc;

      res.status(200).json({
        success: true,
        data: userData,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  // GET SINGLE USER
  getSingleUser: async (req, res) => {
    try {
      const id = req.params.id;

      const user = await User.findById(id);

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const { __v, ...userData } = user._doc;

      res.status(200).json({
        success: true,
        data: userData,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  updateUser: async (req, res) => {
    try {
      const id = req.params.id;

      const userExist = await User.findById(id);

      if (!userExist) {
        return res.status(400).json({
          success: false,
          message: "User does not exist",
        });
      }

      // get normal fields from the request
      const updateData = { ...req.body };

      // Check whether a new profile image was uploaded
      if (req.files && req.files.length > 0) {
        updateData.profileImage = req.files[0].path;
      }

      const updateUser = await User.findByIdAndUpdate(
        id,
        { $set: updateData },
        {
          new: true,
          runValidators: true,
        },
      );
      res.status(200).json({
        success: true,
        message: "User profile updated Successfully",
        data: updateUser,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  deleteUser: async (req, res) => {
    try {
      const id = req.params.id;

      const user = await User.findById(id);

      if (!user) {
        return res.status(400).json({
          success: false,
          message: "User does not exist",
        });
      }

      try {
        /// delete user from firebase Authentication if exist

        await admin.auth().deleteUser(user.firebaseUId);
      } catch (error) {
        // Ignore if Firebase user doesn't exist
        if (error.code !== "auth/user-not-found") {
          throw error;
        }
      }

      // delete mongodb user
      await User.findByIdAndDelete(id);
      res.status(200).json({
        success: true,
        message: "User deleted Successfully",
      });
    } catch (error) {
      console.log("DELETE USER ERROR:", error);

      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
  changeUserRole: async (req, res) => {
    try {
      const userId = req.params.id;

      const { role } = req.body;

      // validate role
      if (!["user", "admin"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid role",
        });
      }

      const userExist = await User.findById(userId);

      if (!userExist) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { role },
        { new: true },
      );

      res.status(200).json({
        success: true,
        message: "Role updated successfully",
        data: updatedUser,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },
};
