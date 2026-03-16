// handles/excelHandler.js
const excelHelper = require("../helpers/excelHelpers");

// Xử lý Excel cơ bản từ buffer
const processExcelFromBuffer = (buffer) => {
    if (!buffer) {
        return { error: "Không có dữ liệu file!" };
    }

    console.log("Processing Excel from buffer, size:", buffer.length);

    return excelHelper.readExcelFromBuffer(buffer);
};

// Xử lý Excel V1 từ buffer
const processExcelFromBufferV1 = (buffer, columnStart, numberOfColumn) => {
    if (!buffer) {
        return { error: "Không có dữ liệu file!" };
    }

    if (!columnStart || !numberOfColumn) {
        return { error: "Thiếu thông tin columnStart hoặc numberOfColumn!" };
    }

    console.log("Processing Excel V1 from buffer:", {
        bufferSize: buffer.length,
        columnStart,
        numberOfColumn
    });

    return excelHelper.readExcelFromBufferV1(buffer, columnStart, numberOfColumn);
};

// Xử lý Excel Defect Rate từ buffer
const processExcelDefectRateFromBuffer = (buffer, planName) => {
    if (!buffer) {
        return { error: "Không có dữ liệu file!" };
    }

    if (!planName) {
        return { error: "Thiếu thông tin planName!" };
    }

    console.log("Processing Excel Defect Rate from buffer:", {
        bufferSize: buffer.length,
        planName
    });

    return excelHelper.readExcelDefectRateFromBuffer(buffer, planName);
};

// Xử lý Excel Defect Rate V1 từ buffer
const processExcelDefectRateFromBufferV1 = (buffer, numOfColumn, startMonth) => {
    if (!buffer) {
        return { error: "Không có dữ liệu file!" };
    }

    if (!numOfColumn || !startMonth) {
        return { error: "Thiếu thông tin numOfColumn hoặc startMonth!" };
    }

    console.log("Processing Excel Defect Rate V1 from buffer:", {
        bufferSize: buffer.length,
        numOfColumn,
        startMonth
    });

    return excelHelper.readExcelDefectRateFromBufferV1(buffer, numOfColumn, startMonth);
};

module.exports = {
    // Buffer-based methods (mới)
    processExcelFromBuffer,
    processExcelFromBufferV1,
    processExcelDefectRateFromBuffer,
    processExcelDefectRateFromBufferV1,
};