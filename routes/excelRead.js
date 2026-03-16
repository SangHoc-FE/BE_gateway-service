const express = require("express");
const router = express.Router();
const ExcelController = require("../controllers/excelRead");
const multer = require("multer");
const path = require("path");

// Cách tối ưu: Kết hợp cả MIME type và extension
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB
    },
    fileFilter: (req, file, cb) => {
        // MIME types có thể có của Excel
        const allowedMimes = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
            'application/vnd.ms-excel', // .xls
            'application/excel',
            'application/x-excel',
            'application/x-msexcel',
            'application/octet-stream' // Fallback cho một số browser
        ];

        // Extensions được phép
        const allowedExtensions = ['.xlsx', '.xls'];
        const fileExtension = path.extname(file.originalname).toLowerCase();

        // Log để debug (có thể bỏ trong production)
        console.log('File validation:', {
            originalname: file.originalname,
            mimetype: file.mimetype,
            extension: fileExtension
        });

        // Kiểm tra extension trước (nhanh hơn)
        if (!allowedExtensions.includes(fileExtension)) {
            return cb(new Error('File phải có định dạng .xlsx hoặc .xls'), false);
        }

        // Kiểm tra MIME type (bảo mật hơn)
        if (!allowedMimes.includes(file.mimetype)) {
            return cb(new Error('MIME type không hợp lệ cho file Excel'), false);
        }

        // Passed all checks
        cb(null, true);
    }
});

// Error handling middleware cho multer
const handleMulterError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                error: { message: 'File quá lớn. Kích thước tối đa là 10MB' }
            });
        }
    }

    if (err.message) {
        return res.status(400).json({
            error: { message: err.message }
        });
    }

    next(err);
};

router.route('/ReadDataFromExcel')
    .post(upload.single("file"), handleMulterError, ExcelController.uploadExcel);

router.route('/ReadDataFromExcelV1')
    .post(upload.single("file"), handleMulterError, ExcelController.uploadExcelV1);

router.route('/ReadDefectRateDataFromExcel')
    .post(upload.single("file"), handleMulterError, ExcelController.uploadExcelDefectRate);

router.route('/ReadDefectRateDataFromExcelV1')
    .post(upload.single("file"), handleMulterError, ExcelController.uploadExcelDefectRateV1);

module.exports = router;