const captainModel = require("../models/captain.model");

const captainService = require("../services/capatain.service");

const blacklistTockenModel = require("../models/blacklistTocken.model");

const { validationResult } = require("express-validator");

const bcrypt = require("bcrypt");

//====================================================
// Controller for captain registration
module.exports.registerCaptain = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, fullname, password, vehicle } = req.body;
  console.log(req.body);

  // Check if captain already exists
  const isCaptainAlreadyExists = await captainModel.findOne({
    email,
  });
  if (isCaptainAlreadyExists) {
    return res.status(400).json({ message: "Captain already exists" });
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, 10);

  // create  a new captain
  const captain = await captainService.createCaptain({
    firstname: fullname.firstname,
    lastname: fullname.lastname,
    email,
    password: hashedPassword,
    color: vehicle.color,
    plate: vehicle.plate,
    capacity: vehicle.capacity,
    vehicleType: vehicle.vehicleType,
  });

  const token = captain.generateAuthToken();

  res.status(201).json({ token, captain });
};

//====================================================
// Controller for captain login
module.exports.loginCaptain = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;
  // Check if captain exists
  const captain = await captainModel.findOne({ email }).select("+password");
  if (!captain) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  // Compare password
  const isMatch = await captain.comparePassword(password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid email or password" });
  }

  // Generate token
  const token = captain.generateAuthToken();
  res.status(200).json({ token, captain });
};

//=================================================
//controller for getting captain profile
module.exports.getCaptainProfile = async (req, res, next) => {
  res.status(200).json({ captain: req.captain });
};
//=================================================
// Controller for captain logout
module.exports.logoutCaptain = async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization.split(" ")[1];

  await blacklistTockenModel.create({ token });

  // Clear the cookie
  res.clearCookie("token");
  res.status(200).json({ message: "Logged out successfully" });
};
