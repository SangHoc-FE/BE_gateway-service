const express = require('express');
const router = express.Router();
const defaultLanguage = require('../../controllers/noauth/defaultLanguage');
// const passport = require('passport');
// require('../../../middlewares/passport');
router.route("/")
    .post(
        defaultLanguage.GetLanguageDefault
    )
module.exports = router