const express = require('express');
const router = express.Router();
const languagelogin = require('../../controllers/noauth/languagelogin');
// const passport = require('passport');
// require('../../../middlewares/passport');
router.route("/")
    .post(
        languagelogin.GetLanguageLogin
    )
module.exports = router