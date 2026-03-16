const excelHandler = require("../handles/excelHandler");

const uploadExcel = (req, res) => {
    try {
        const file = req.file;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Không có file được tải lên!"
            });
        }

        console.log("Processing Excel file:", {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size
        });

        // Xử lý từ buffer thay vì file path
        const data = excelHandler.processExcelFromBuffer(file.buffer);

        if (data.error) {
            return res.status(400).json({ success: false, message: data.error });
        }

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Upload Excel error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const uploadExcelV1 = (req, res) => {
    try {
        const file = req.file;
        const columnStart = req.body.columnStart;
        const numberOfColumn = parseInt(req.body.numberOfColumn);

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Không có file được tải lên!"
            });
        }

        if (!columnStart || !numberOfColumn) {
            return res.status(400).json({
                success: false,
                message: "Thiếu thông tin columnStart hoặc numberOfColumn!"
            });
        }

        console.log("Processing Excel V1:", {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            columnStart,
            numberOfColumn
        });

        // Xử lý từ buffer thay vì file path
        const data = excelHandler.processExcelFromBufferV1(file.buffer, columnStart, numberOfColumn);

        if (data.error) {
            return res.status(400).json({ success: false, message: data.error });
        }

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Upload Excel V1 error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const uploadExcelDefectRate = (req, res) => {
    try {
        const file = req.file;
        const planName = req.body.planName;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Không có file được tải lên!"
            });
        }

        if (!planName) {
            return res.status(400).json({
                success: false,
                message: "Thiếu thông tin planName!"
            });
        }

        console.log("Processing Excel Defect Rate:", {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            planName
        });

        // Xử lý từ buffer thay vì file path
        const data = excelHandler.processExcelDefectRateFromBuffer(file.buffer, planName);

        if (data.error) {
            return res.status(400).json({ success: false, message: data.error });
        }

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Upload Excel Defect Rate error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

const uploadExcelDefectRateV1 = (req, res) => {
    try {
        const file = req.file;
        const numOfColumn = parseInt(req.body.aNumOfColumn);
        const startMonth = req.body.startMonth;

        if (!file) {
            return res.status(400).json({
                success: false,
                message: "Không có file được tải lên!"
            });
        }

        if (!numOfColumn || !startMonth) {
            return res.status(400).json({
                success: false,
                message: "Thiếu thông tin aNumOfColumn hoặc startMonth!"
            });
        }

        console.log("Processing Excel Defect Rate V1:", {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
            numOfColumn,
            startMonth
        });

        // Xử lý từ buffer thay vì file path
        const data = excelHandler.processExcelDefectRateFromBufferV1(file.buffer, numOfColumn, startMonth);

        if (data.error) {
            return res.status(400).json({ success: false, message: data.error });
        }

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Upload Excel Defect Rate V1 error:", error);
        res.status(400).json({ success: false, message: error.message });
    }
};

module.exports = {
    uploadExcel,
    uploadExcelV1,
    uploadExcelDefectRate,
    uploadExcelDefectRateV1
};