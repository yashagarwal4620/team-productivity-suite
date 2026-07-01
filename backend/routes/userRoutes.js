const express = require('express');
const router  = express.Router();

const userController = require('../controllers/userController');
const { protect }        = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/employees', protect, authorizeRoles('Admin','HR','TeamLead'), userController.getEmployees);
router.get('/',          protect, authorizeRoles('Admin','HR'),            userController.getAllUsers);
router.get('/:id',       protect, authorizeRoles('Admin','HR'),            userController.getUserById);
router.put('/:id',       protect, authorizeRoles('Admin'),                 userController.updateUser);
router.delete('/:id',    protect, authorizeRoles('Admin'),                 userController.deleteUser);

module.exports = router;