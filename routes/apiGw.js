const express = require("express");
const router = express.Router();
const DynamicApiController = require("../controllers/apiGw");
const passport = require('passport');
require('../middlewares/passport');
// const { validateBody, validateParam, schemas } = require("../helpers");

router.route("/*").all(
    passport.authenticate('jwt', { session: false }),
    DynamicApiController.forwardRequest
);

module.exports = router;
