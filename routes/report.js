const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report');
const { validateBody, validateParam, schemas } = require('../helpers');
const passport = require('passport');
require('../middlewares/passport');


router.route('/mes/:Report_Id') // "Report_Id" là tên file report (không có đuôi .html)
    .get(
        // passport.authenticate('jwt', { session: false }),
        reportController.getReport
    )

router.route('/download/mes/:Report_File_Name') // "Report_File_Name" là tên file report đầy đủ
    .get(
        // passport.authenticate('jwt', { session: false }),
        reportController.downloadReport
    )

module.exports = router