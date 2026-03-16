const path = require('path');

const getReport = async (req, res, next) => {
    console.log(new Date() + " || get report: " + req.params.Report_Id);
    try {
        const filePath = path.join(__dirname, '..', 'public', 'report', `${req.params.Report_Id}.html`);        
        return res.sendFile(filePath, (err)=>{
            if(err){
                console.log(err);
                return res.status(500).json({ error: "Could not get report" });
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Could not get report" });
    }
}


/*
    flow view report:
    1. user tạo sự kiện xem báo cáo => call về mes service
    2. trong mes service, sử dụng crystal report để tạo file html report
    => lưu file html report vào thư mục public/report trong gateway-service (đường dẫn: cấu hình trong app.config của mes service)
    3. mes sevice trả về client đường dẫn link get api của gateway-service để lấy file html report: 
    ===> ví dụ: "http://localhost:3500/report/mes/<tên file report>.html"

    4. gateway-service: có 1 cronjob để định kỳ xóa file html report cũ (cấu hình trong config.js của gateway-service về chu kỳ xóa file html report cũ)
*/

const downloadReport = async (req, res, next) => {
    console.log(new Date() + " || download report: " + req.params.Report_File_Name);
    try {
        const filePath = path.join(__dirname, '..', 'public', 'report', `${req.params.Report_File_Name}`);
        return res.download(filePath, (err)=>{
            if(err){
                console.log(err);
                return res.status(500).json({ error: "Could not download report..." });
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ error: "Could not download report" });
    }
}

module.exports = {
    getReport,
    downloadReport,
};