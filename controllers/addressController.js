const Address = require("../models/address");
const User = require("../models/User");

// create address

exports.createAddress = async (req, res) => {
  try {
    const {
      name,
      phoneNumber,
      street,
      city,
      SubCity,
      postalCode,
      country,
      latitude,
      longitude,
    } = req.body;

    // firebase uid from middleware
    const firebaseUid = req.user.uid;

    // find mongodb user
    const user = await User.findOne({
      firebaseUId: firebaseUid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const userId = user._id;

    // check if the same user already exact address
    const existingAddress = await Address.findOne({
      userId,
      name,
      phoneNumber,
      street,
      city,
      SubCity,
      postalCode,
      country,
    });

    if (existingAddress) {
      return res.status(400).json({
        success: false,
        message: "This address already exists",
      });
    }

    //console.log(req.user);
    // const userId = req.user.id;

    // If this is the user's first address,
    // automatically make it selected.
    const addressCount = await Address.countDocuments({ userId });
    const address = await Address.create({
      userId,
      name,
      phoneNumber,
      street,
      SubCity,
      city,
      postalCode,
      country,
      latitude,
      longitude,
      isSelected: addressCount === 0,
    });

    res.status(201).json({
      success: true,
      message: "Address created successfully.",
      data: address,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// get all adresses /admin
exports.getAllAddressesAdmin = async (req, res) => {
  try {
    const addresses = await Address.find()
      .populate("userId", "name email phone username")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/// GET ALL ADDRESSES OF CURRENT USER
exports.getAllAddresses = async (req, res) => {
  try {
    const firebaseUid = req.user.uid;

    const user = await User.findOne({
      firebaseUId: firebaseUid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const userId = user._id;

    const addresses = await Address.find({ userId }).sort({
      isSelected: -1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/// GET SINGLE ADDRESS
exports.getAddress = async (req, res) => {
  try {
    const user = await User.findOne({
      firebaseUId: firebaseUid,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const address = await Address.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/// UPDATE ADDRESS
exports.updateAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      data: address,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/// DELETE ADDRESS
exports.deleteAddress = async (req, res) => {
  try {
    const address = await Address.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    // If deleted address was selected,
    // make another one selected automatically.
    if (address.isSelected) {
      const anotherAddress = await Address.findOne({
        userId: req.user.id,
      }).sort({ createdAt: -1 });

      if (anotherAddress) {
        anotherAddress.isSelected = true;
        await anotherAddress.save();
      }
    }

    res.status(200).json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

/// SELECT DEFAULT ADDRESS
exports.selectAddress = async (req, res) => {
  try {
    const userId = req.user.id;

    // Remove previous selection
    await Address.updateMany({ userId }, { isSelected: false });

    // Select current address
    const address = await Address.findOneAndUpdate(
      {
        _id: req.params.id,
        userId,
      },
      {
        isSelected: true,
      },
      {
        new: true,
      },
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Default address updated.",
      data: address,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
