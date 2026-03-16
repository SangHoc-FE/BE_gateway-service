const express = require('express');
const router = express.Router();
const HtmlFromController = require('../controllers/htmlForm');
const passport = require('passport');
require('../middlewares/passport');


router.route('/')
    .post(
        passport.authenticate('jwt', { session: false }),
        HtmlFromController.getForm  // NEW CONCEPT
    )

module.exports = router