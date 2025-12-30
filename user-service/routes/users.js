var express = require('express');
var router = express.Router();
const userCtrl=require('../controllers/userController');
router.post("/register",userCtrl.createUser);
router.post("/login",userCtrl.login);
module.exports = router;
