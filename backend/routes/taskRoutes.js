const express = require('express');
const router  = express.Router();

const taskController = require('../controllers/taskController');
const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/',    protect, taskController.getTasks);
router.post('/',   protect, authorizeRoles('Admin','TeamLead','HR'), taskController.upload.array('attachments', 5), taskController.createTask);
router.get('/:id',    protect, taskController.getTaskById);
router.put('/:id',    protect, taskController.updateTask);
router.delete('/:id', protect, authorizeRoles('Admin','TeamLead'), taskController.deleteTask);
router.get('/:id/comments',  protect, taskController.getComments);
router.post('/:id/comments', protect, taskController.addComment);

module.exports = router;