const router = require('express').Router();

router.use('/auth', require('./authroutes'));
router.use('/posts', require('./postroutes'));

module.exports = router;
