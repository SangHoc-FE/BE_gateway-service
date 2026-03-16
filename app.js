require("@datdp88/nodejs-datdp-pretty-console-log");
console.log(
  `_bg_yellow =============_bg_red START APP _bg_yellow =============`
);
const config = require("./configs");
const express = require("express");
const path = require("path");
const fs = require("fs");
const bodyParser = require("body-parser");
const { initSocket } = require("./sockets");
const app = express();

app.use(express.json({ limit: "50mb" }));

const apiGwRoute = require("./routes/apiGw");

// *** specifix cases:
const userRoute = require("./routes/user");
const defaultlanguageRoute = require("./routes/noauth/defaultLanguage");
const languageloginRoute = require("./routes/noauth/languagelogin");
const htmlFormRoute = require("./routes/htmlForm");
const machineRecipeRoute = require("./routes/machineRecipe");
const excelRoute = require("./routes/excelRead");
const reportRoute = require("./routes/report");

const cors = require("cors");
app.use(cors());
app.use(bodyParser.json());

// lấy timestamp unix hệ thống
app.get("/time", (req, res) =>
  res.send({
    time: Math.floor(Date.now() / 1000),
  })
);

app.use("/api/", apiGwRoute); // authenticate

// *** specifix cases:
app.use("/user", userRoute);
app.use("/defaultLanguage", defaultlanguageRoute);
app.use("/languagelogin", languageloginRoute);
app.use("/core/htmlForm", htmlFormRoute);
app.use("/machineRecipe", machineRecipeRoute);
// Read data from excel
app.use("/excel", excelRoute);

// xem + tải về report
app.use("/report", reportRoute);

// ========== 🔥 TÍCH HỢP DỌN FILE CŨ ==========
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;
const reportFolder = path.join(__dirname, "public", "report");

function deleteOldFilesInFolder(folderPath) {
  const now = Date.now();

  fs.readdir(folderPath, (err, files) => {
    if (err) {
      // console.error("❌ Lỗi đọc thư mục:", err);
      return;
    }

    files.forEach((file) => {
      const ext = path.extname(file).toLowerCase();

      // ✅ Chỉ xử lý các file .pdf hoặc .xlsx
      if (ext !== ".pdf" && ext !== ".xlsx") return;

      const filePath = path.join(folderPath, file);

      fs.stat(filePath, (err, stats) => {
        if (err) {
          // console.error("❌ Lỗi đọc file:", err);
          return;
        }

        const fileAge = now - stats.birthtimeMs;

        if (fileAge > TWO_DAYS_MS) {
          fs.unlink(filePath, (err) => {
            if (err) {
              // console.error("❌ Không thể xóa file:", file, err);
            } else {
              //console.log("🗑️ Đã xóa file cũ:", file);
            }
          });
        }
      });
    });
  });
}

// ✅ Gọi khi khởi động
deleteOldFilesInFolder(reportFolder);

// 🔁 Gọi định kỳ mỗi ngày
setInterval(() => {
  deleteOldFilesInFolder(reportFolder);
}, 23 * 60 * 60 * 1000);
// =============================================

// ========== ✅ TẢI FILE APK ==========
const apkFolder = path.join(__dirname, "public", "meiko_app_apk");
app.use("/apk", express.static(apkFolder)); // Cho phép truy cập trực tiếp: /apk/<file.apk>

app.get("/download-apk", (req, res) => {
  const fileName = req.query.filename;

  const filePath = path.join(apkFolder, fileName);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: "File not found." });
  }

  res.download(filePath, fileName, (err) => {
    if (err) {
      console.error("❌ Download error:", err);
      res.status(500).json({ error: "Failed to download file." });
    }
  });
});

// http://localhost:3800/apk/meiko_app_v1.2.apk (Link tải file trực tiếp)
// http://localhost:3800/download-apk?filename=meiko_app_v1.2.apk (Link tải file có kiểm tra tên file)

// Catch 404 Errors and forward them to error handler
app.use((req, res, next) => {
  const err = new Error("Not Found");
  err.status = 404;
  next(err);
});

// Error handler function
app.use((err, req, res, next) => {
  const error = err || {};
  const status = err.status || 500;

  // response to client
  return res.status(status).json({
    error: {
      message: error.message,
    },
  });
});

var server = require("http").Server(app);

initSocket(server);

// Start the server
server.listen(config.serverPort, () =>
  console.info(`Server is listening on port _yellow ${config.serverPort}`)
);
