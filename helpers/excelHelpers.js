const xlsx = require('xlsx');

const readExcelFromBuffer = (buffer) => {
    try {
        // Read workbook from buffer with optimized options
        const workbook = xlsx.read(buffer, {
            type: 'buffer',
            cellDates: false,
            cellNF: false,
            cellHTML: false,
            cellStyles: false,
            sheetStubs: false,
            bookDeps: false,
            bookFiles: false,
            bookProps: false,
            bookSheets: false,
            bookVBA: false
        });

        // Get the second sheet (index 1)
        const sheetName = workbook.SheetNames[1];
        const worksheet = workbook.Sheets[sheetName];

        // Get sheet range to avoid processing unnecessary cells
        const range = xlsx.utils.decode_range(worksheet['!ref']);

        // Define column indices (pre-calculate once)
        const startColumnIndex = 57; // BF column (0-indexed: 1*26 + 5 = 31, but BF is actually 57)
        const endColumnIndex = 68;   // BQ column
        const factoryColumnIndex = 5; // F column
        const productColumnIndex = 9; // J column

        // Month names array (pre-defined)
        const months = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

        const extractedData = [];
        const factorySet = new Set(); // To collect unique factory names

        // Process rows directly from range, starting from row 9 (skip first 8 rows)
        for (let rowNum = range.s.r + 8; rowNum <= range.e.r; rowNum++) {
            // Get factory cell value directly
            const factoryCell = worksheet[xlsx.utils.encode_cell({ r: rowNum, c: factoryColumnIndex })];
            const factoryValue = factoryCell ? factoryCell.v : null;

            // Add factory to set if it exists
            if (factoryValue !== null && factoryValue !== undefined && factoryValue !== "") {
                factorySet.add(factoryValue);
            }

            // Check if row has any data in the target columns
            let hasData = false;
            for (let colNum = startColumnIndex; colNum <= endColumnIndex; colNum++) {
                const cell = worksheet[xlsx.utils.encode_cell({ r: rowNum, c: colNum })];
                if (cell && cell.v !== null && cell.v !== undefined) {
                    hasData = true;
                    break;
                }
            }

            // Skip empty rows or rows without factory value
            if (!hasData || !factoryValue) continue;

            // Get product code
            const productCell = worksheet[xlsx.utils.encode_cell({ r: rowNum, c: productColumnIndex })];
            const productCode = productCell ? productCell.v : "UNKNOWN";

            // Create row object
            const transformedRow = {
                Factory: factoryValue,
                Product_Id: productCode
            };

            // Extract monthly data efficiently - preserve original number format
            for (let i = 0; i < 12; i++) {
                const colNum = startColumnIndex + i;
                const cell = worksheet[xlsx.utils.encode_cell({ r: rowNum, c: colNum })];

                // Keep original number format (both integer and decimal)
                const value = cell && typeof cell.v === 'number' ? cell.v : 0;
                transformedRow[months[i]] = value;
            }

            extractedData.push(transformedRow);
        }

        // Convert Set to Array for factories
        const factories = Array.from(factorySet);

        return {
            data: extractedData,
            factories: factories
        };
    } catch (error) {
        console.error("Error reading Excel buffer:", error);
        return {
            code: '500',
            message: "Lỗi không xác định khi đọc file Excel",
            details: error.toString()
        };
    }
};

const readExcelFromBufferV1 = (buffer, columnStart, numberOfColumn) => {
    try {
        // Read workbook from buffer with minimal options for better performance
        const workbook = xlsx.read(buffer, {
            type: 'buffer',
            cellDates: false,
            cellNF: false,
            cellHTML: false,
            cellStyles: false,
            sheetStubs: false,
            bookDeps: false,
            bookFiles: false,
            bookProps: false,
            bookSheets: false,
            bookVBA: false,
            dense: true // Use dense mode for better performance
        });

        // Get the second sheet (index 1)
        const sheetName = workbook.SheetNames[1];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to array format for faster processing
        const sheetData = xlsx.utils.sheet_to_json(worksheet, {
            header: 1,
            defval: null,
            raw: true // Keep raw values to preserve numbers
        });

        // Pre-calculate column indices
        const startColumnIndex = columnStart.split('').reduce((acc, char) =>
            acc * 26 + (char.charCodeAt(0) - 'A'.charCodeAt(0) + 1), 0) - 1;
        const endColumnIndex = startColumnIndex + numberOfColumn - 1;
        const factoryColumnIndex = 5; // F column
        const productColumnIndex = 9; // J column

        // Month name mapping
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

        // Extract month headers from row 7 (index 6)
        const monthHeaders = [];
        const headerRow = sheetData[6] || [];
        for (let i = 0; i < numberOfColumn; i++) {
            const colIndex = startColumnIndex + i;
            let headerValue = headerRow[colIndex];

            if (headerValue) {
                // Clean header value - remove "月" and extract first part
                const cleanHeader = headerValue.toString().split(/[\s\.\-\/\\]+/)[0].replace(/月/g, '');
                const monthIndex = parseInt(cleanHeader) - 1;

                if (!isNaN(monthIndex) && monthIndex >= 0 && monthIndex < 12) {
                    monthHeaders.push(monthNames[monthIndex]);
                } else {
                    monthHeaders.push(`Col_${colIndex + 1}`);
                }
            } else {
                monthHeaders.push(`Col_${colIndex + 1}`);
            }
        }

        const extractedData = [];
        const factorySet = new Set();

        // Process data starting from row 9 (index 8)
        const startRow = 8;
        const dataRows = sheetData.slice(startRow);

        for (const row of dataRows) {
            if (!row || row.length === 0) continue;

            const factoryValue = row[factoryColumnIndex];

            // Skip if no factory value
            if (!factoryValue) continue;

            // Check if row has any numeric data in target columns
            let hasData = false;
            for (let i = 0; i < numberOfColumn; i++) {
                const colIndex = startColumnIndex + i;
                const cellValue = row[colIndex];
              
                if (cellValue !== null && cellValue !== undefined && cellValue !== '' &&
                    (typeof cellValue === 'number' || !isNaN(parseFloat(cellValue)))) {
                    hasData = true;
                    break;
                }
            }

            if (!hasData) continue;

            // Add factory to set
            factorySet.add(factoryValue);

            // Get product code
            const productCode = row[productColumnIndex] || "UNKNOWN";

            // Create flat structure object
            const transformedRow = {
                Factory: factoryValue,
                Product_Id: productCode
            };

            // Add month data as direct properties - preserve original number format
            for (let i = 0; i < numberOfColumn; i++) {
                const colIndex = startColumnIndex + i;
                const cellValue = row[colIndex];

                // Preserve original number format (both integer and decimal)
                let value = 0;
                if (cellValue !== null && cellValue !== undefined && cellValue !== '') {
                    if (typeof cellValue === 'number') {
                        value = cellValue;
                    } else if (typeof cellValue === 'string') {
                        const cleaned = cellValue.replace(',', '.'); // hỗ trợ locale
                        if (!isNaN(parseFloat(cleaned))) {
                            value = parseFloat(cleaned);
                        }
                    }                    
                }

                transformedRow[monthHeaders[i]] = value;
            }

            extractedData.push(transformedRow);
        }

        // Get start month from the first column header
        const startMonth = monthHeaders[0] || columnStart;

        return {
            data: extractedData,
            factories: Array.from(factorySet),
            startMonth: startMonth
        };

    } catch (error) {
        console.error("Error reading Excel buffer:", error);
        return {
            success: false,
            code: '500',
            message: "Lỗi không xác định khi đọc file Excel",
            details: error.toString()
        };
    }
};

const readExcelDefectRateFromBuffer = (buffer, planName) => {
    try {
        // Read the workbook from buffer
        const workbook = xlsx.read(buffer, {
            type: 'buffer'
        });

        // Get the first sheet (index 0)
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert worksheet to array to access headers
        const sheetData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });

        // Dynamically find years from the column names
        const headerRow = sheetData[0];
        const yearColumns = headerRow.filter(col =>
            typeof col === 'string' && /^\d{4}$/.test(col.trim())
        );

        // Check for insufficient year columns
        if (yearColumns.length < 2) {
            return {
                code: '406',
                message: "Not enough year columns",
                details: {
                    foundYears: yearColumns,
                    requiredYears: 2
                }
            };
        }

        // Take the first two years found
        const startYear = yearColumns[0];
        const endYear = yearColumns[1];

        // Check for year mismatch
        if (startYear !== planName) {
            return {
                code: '407',
                message: "The plan year does not match",
                details: {
                    expectedYear: planName,
                    foundYear: startYear
                }
            };
        }

        // Check startYear smaller than endYear
        if (startYear >= endYear || endYear - startYear !== 1) {
            return {
                code: '408',
                message: "The start year must be smaller than the end year and cannot be more than 1 year apart",
                details: {
                    foundStartYear: startYear,
                    foundEndYear: endYear
                }
            };
        }

        // Get month columns
        const monthColumns = [
            '04', '05', '06', '07', '08', '09', '10', '11', '12',
            '01', '02', '03'
        ];

        // Process data from row 2 onwards (index 1)
        const results = [];

        // Start from row 2 (index 1)
        for (let i = 1; i < sheetData.length; i++) {
            const row = sheetData[i];

            // Skip rows where the first column (Product ID) is empty or null
            if (!row[0] || String(row[0]).trim() === '') continue;

            // Create month data object - preserve original number format
            const monthData = {};
            monthColumns.forEach((month, index) => {
                const monthName = getMonthName(month);
                const value = row[index + 1];

                // Preserve original data format - don't convert numbers to strings
                if (value !== null && value !== undefined) {
                    // Keep numbers as numbers, strings as strings (after trimming)
                    if (typeof value === 'number') {
                        monthData[monthName] = value;
                    } else {
                        monthData[monthName] = String(value).trim();
                    }
                }
            });

            // Only add to results if there's at least one month value
            if (Object.keys(monthData).length > 0) {
                results.push({
                    Product_Id: String(row[0]).trim(),
                    fromYear: String(startYear),
                    toYear: String(endYear),
                    ...monthData
                });
            }
        }

        // Return successful result with 200 status code
        return {
            code: '200',
            message: "Đọc file thành công",
            Product_Data: results
        };

    } catch (error) {
        // Log the full error for debugging
        console.error("Error reading Excel buffer:", error);

        // Return generic error response
        return {
            code: '500',
            message: "Lỗi không xác định khi đọc file Excel",
            details: error.toString()
        };
    }
}

const readExcelDefectRateFromBufferV1 = (buffer, numOfColumn, startMonth) => {
    try {
        // Read the workbook from buffer
        const workbook = xlsx.read(buffer, {
            type: 'buffer'
        });

        // Get the first sheet (index 0)
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert worksheet to array to access data
        const sheetData = xlsx.utils.sheet_to_json(worksheet, { header: 1 });

        // Validate and convert numOfColumn to number
        const numOfColumnNumber = parseInt(numOfColumn);
        if (!numOfColumnNumber || numOfColumnNumber < 1) {
            return {
                code: '400',
                message: "Number of columns must be at least 1",
                details: {
                    providedColumns: numOfColumn,
                    convertedNumber: numOfColumnNumber,
                    minimumRequired: 1
                }
            };
        }

        // Helper function to convert month name to number
        const getMonthNumber = (monthInput) => {
            const monthNameToNumber = {
                'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
                'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
                'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
            };

            // If already a number, return as is
            if (['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'].includes(monthInput)) {
                return monthInput;
            }

            // If it's a month name, convert to number
            return monthNameToNumber[monthInput] || null;
        };

        // Convert startMonth to number format
        const startMonthNumber = getMonthNumber(startMonth);

        // Validate startMonth parameter
        if (!startMonthNumber) {
            return {
                code: '403',
                message: "Invalid start month. Must be between 01-12 or month name (Jan-Dec)",
                details: {
                    providedStartMonth: startMonth,
                    validNumbers: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
                    validNames: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
                }
            };
        }

        // Check if we have enough data rows
        if (sheetData.length < 2) {
            return {
                code: '401',
                message: "Not enough data rows in the file",
                details: {
                    foundRows: sheetData.length,
                    requiredRows: 2
                }
            };
        }

        // Get header row to understand column structure
        const headerRow = sheetData[0];

        // Check if we have enough columns in the file
        // We need Product_Id column (A) + numOfColumnNumber data columns
        if (headerRow.length < numOfColumnNumber + 1) {
            return {
                code: '402',
                message: "Not enough columns in the file",
                details: {
                    foundColumns: headerRow.length,
                    requiredColumns: numOfColumnNumber + 1 // +1 for Product_Id column
                }
            };
        }

        // Generate month sequence starting from startMonth
        const generateMonthSequence = (startMonth, numMonths) => {
            const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
            const startIndex = months.indexOf(startMonth);
            const sequence = [];

            for (let i = 0; i < numMonths; i++) {
                const monthIndex = (startIndex + i) % 12;
                sequence.push(months[monthIndex]);
            }

            return sequence;
        };

        // Generate the month sequence for the columns
        const monthSequence = generateMonthSequence(startMonthNumber, numOfColumnNumber);

        // Process data from row 2 onwards (index 1)
        const results = [];

        // Start from row 2 (index 1)
        for (let i = 1; i < sheetData.length; i++) {
            const row = sheetData[i];

            // Skip rows where the first column (Product ID) is empty or null
            if (!row[0] || String(row[0]).trim() === '') continue;

            // Check if row has complete data from column B to column B+numOfColumnNumber-1
            let hasCompleteData = true;
            const rowData = {};

            // Get Product_Id from column A (index 0)
            rowData.Product_Id = String(row[0]).trim();

            // Process numOfColumnNumber data columns starting from B (index 1)
            for (let colIndex = 1; colIndex <= numOfColumnNumber; colIndex++) {
                const cellValue = row[colIndex];

                // Check if cell has data (not null, undefined, or empty string)
                if (cellValue === null || cellValue === undefined || String(cellValue).trim() === '') {
                    hasCompleteData = false;
                    break;
                }

                // Get corresponding month name for this column
                const monthNum = monthSequence[colIndex - 1]; // -1 because colIndex starts from 1
                const monthName = getMonthName(monthNum);

                // Preserve original data format - don't convert numbers to strings
                if (typeof cellValue === 'number') {
                    rowData[monthName] = cellValue;
                } else if (typeof cellValue === 'string') {
                    const cleaned = cellValue.replace(',', '.');
                    if (!isNaN(parseFloat(cleaned))) {
                        rowData[monthName] = parseFloat(cleaned); // chuyển thành số
                    } else {
                        rowData[monthName] = cleaned.trim(); // giữ chuỗi
                    }
                }
            }

            // Only add rows that have complete data
            if (hasCompleteData) {
                results.push(rowData);
            }
        }

        // Check if we found any valid data
        if (results.length === 0) {
            return {
                code: '404',
                message: "No rows found with complete data",
                details: {
                    totalRowsProcessed: sheetData.length - 1,
                    validRowsFound: 0
                }
            };
        }

        // Return successful result with 200 status code
        return {
            code: '200',
            message: "Đọc file thành công",
            totalRows: results.length,
            columnsProcessed: numOfColumnNumber,
            startMonth: startMonthNumber,
            monthSequence: monthSequence.map(month => getMonthName(month)),
            Product_Data: results
        };

    } catch (error) {
        // Log the full error for debugging
        console.error("Error reading Excel buffer:", error);

        // Return generic error response
        return {
            code: '500',
            message: "Lỗi không xác định khi đọc file Excel",
            details: error.toString()
        };
    }
}

// Helper function to convert month number to name
const getMonthName = (monthNum) => {
    const monthMap = {
        '04': 'Apr', '05': 'May', '06': 'Jun',
        '07': 'Jul', '08': 'Aug', '09': 'Sep',
        '10': 'Oct', '11': 'Nov', '12': 'Dec',
        '01': 'Jan', '02': 'Feb', '03': 'Mar'
    };
    return monthMap[monthNum] || monthNum;
}

module.exports = {
    // Buffer-based methods
    readExcelFromBuffer,
    readExcelFromBufferV1,
    readExcelDefectRateFromBuffer,
    readExcelDefectRateFromBufferV1,

    // Keep original file-based methods for backward compatibility
    readExcelFile: (filePath) => {
        const fs = require('fs');
        const buffer = fs.readFileSync(filePath);
        return readExcelFromBuffer(buffer);
    },
    readExcelFileV1: (filePath, columnStart, numberOfColumn) => {
        const fs = require('fs');
        const buffer = fs.readFileSync(filePath);
        return readExcelFromBufferV1(buffer, columnStart, numberOfColumn);
    },
    readExcelFileDefectRate: (filePath, planName) => {
        const fs = require('fs');
        const buffer = fs.readFileSync(filePath);
        return readExcelDefectRateFromBuffer(buffer, planName);
    },
    readExcelFileDefectRateV1: (filePath, numOfColumn, startMonth) => {
        const fs = require('fs');
        const buffer = fs.readFileSync(filePath);
        return readExcelDefectRateFromBufferV1(buffer, numOfColumn, startMonth);
    }
};