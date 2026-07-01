const User = require('../models/User');

// @desc   Get all users
// @route  GET /api/users
// @access Admin, HR
const getAllUsers = async (req, res) => {
  const users = await User.find({}).select('-password').sort({ createdAt: -1 });
  res.json(users);
};

// @desc   Get single user by ID
// @route  GET /api/users/:id
// @access Admin, HR
const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

// @desc   Update user (Admin only)
// @route  PUT /api/users/:id
// @access Admin
const updateUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.name       = req.body.name       || user.name;
  user.email      = req.body.email      || user.email;
  user.role       = req.body.role       || user.role;
  user.department = req.body.department || user.department;
  user.isActive   = req.body.isActive   ?? user.isActive;

  const updated = await user.save();
  res.json(updated);
};

// @desc   Delete user (Admin only)
// @route  DELETE /api/users/:id
// @access Admin
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  await user.deleteOne();
  res.json({ message: 'User removed successfully' });
};

// @desc   Get all employees (for task assignment dropdown)
// @route  GET /api/users/employees
// @access Admin, HR, TeamLead
const getEmployees = async (req, res) => {
  const employees = await User.find({ role: 'Employee', isActive: true })
    .select('name email department')
    .sort({ name: 1 });
  res.json(employees);
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, getEmployees };