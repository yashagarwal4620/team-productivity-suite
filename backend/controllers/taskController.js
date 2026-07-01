const Task        = require('../models/Task');
const TaskComment = require('../models/TaskComment');
const multer      = require('multer');
const path        = require('path');

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// @desc   Create task
// @route  POST /api/tasks
// @access Admin, TeamLead
const createTask = async (req, res) => {
  const { title, description, assignedTo, priority, deadline } = req.body;

  const task = await Task.create({
    title,
    description,
    assignedTo,
    assignedBy: req.user._id,
    priority,
    deadline,
    attachments: req.files ? req.files.map(f => f.filename) : [],
  });

  const populated = await task.populate([
    { path: 'assignedTo', select: 'name email' },
    { path: 'assignedBy', select: 'name email' },
  ]);

  // Real-time notification to assigned user
  if (req.io) {
    req.io.to(assignedTo.toString()).emit('newTask', {
      message: `New task assigned: ${title}`,
      task:    populated,
    });
  }

  res.status(201).json(populated);
};

// @desc   Get all tasks (with filters)
// @route  GET /api/tasks?status=Todo&priority=High
// @access Private
const getTasks = async (req, res) => {
  const filter = {};

  // Employees only see their own tasks
  if (req.user.role === 'Employee') {
    filter.assignedTo = req.user._id;
  }

  if (req.query.status)   filter.status   = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.userId)   filter.assignedTo = req.query.userId;

  const tasks = await Task.find(filter)
    .populate('assignedTo', 'name email')
    .populate('assignedBy', 'name email')
    .sort({ createdAt: -1 });

  res.json(tasks);
};

// @desc   Get single task
// @route  GET /api/tasks/:id
// @access Private
const getTaskById = async (req, res) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('assignedBy', 'name email');

  if (!task) return res.status(404).json({ message: 'Task not found' });
  res.json(task);
};

// @desc   Update task
// @route  PUT /api/tasks/:id
// @access Private
const updateTask = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  // Employees can only update status and hoursSpent
  if (req.user.role === 'Employee') {
    task.status     = req.body.status     || task.status;
    task.hoursSpent = req.body.hoursSpent ?? task.hoursSpent;
  } else {
    task.title       = req.body.title       || task.title;
    task.description = req.body.description || task.description;
    task.assignedTo  = req.body.assignedTo  || task.assignedTo;
    task.status      = req.body.status      || task.status;
    task.priority    = req.body.priority    || task.priority;
    task.deadline    = req.body.deadline    || task.deadline;
    task.hoursSpent  = req.body.hoursSpent  ?? task.hoursSpent;
  }

  const updated = await task.save();
  res.json(updated);
};

// @desc   Delete task
// @route  DELETE /api/tasks/:id
// @access Admin, TeamLead
const deleteTask = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  await task.deleteOne();
  await TaskComment.deleteMany({ task: req.params.id });
  res.json({ message: 'Task deleted successfully' });
};

// @desc   Add comment to task
// @route  POST /api/tasks/:id/comments
// @access Private
const addComment = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  const comment = await TaskComment.create({
    task:    req.params.id,
    user:    req.user._id,
    comment: req.body.comment,
  });

  const populated = await comment.populate('user', 'name avatar');
  res.status(201).json(populated);
};

// @desc   Get comments for a task
// @route  GET /api/tasks/:id/comments
// @access Private
const getComments = async (req, res) => {
  const comments = await TaskComment.find({ task: req.params.id })
    .populate('user', 'name avatar')
    .sort({ createdAt: 1 });
  res.json(comments);
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask, addComment, getComments, upload };