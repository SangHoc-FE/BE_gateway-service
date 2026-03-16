var moment = require("moment");
const config = require("../configs/index");
const forwardAPI = require("../handles/forwardAPI");

const forwardRequest = async (req, res, next) => {

  //CONCEPT (cũ): chỉ mapping được các api dạng api đơn giản /api/mes, /api/user, /api/dynamics
  // let urlRouter = req.originalUrl.split("/")[2].toUpperCase() || "";
  // let api = config[urlRouter] || "";
  // // console.log("*****************: ", req.originalUrl);
  
  // if((req.originalUrl.split("/")[1] + "").trim().toLowerCase() === "apis"){
  //   req.originalUrl = req.originalUrl.replace("apis", "api");
  // }

  // if(api + "" === "" || api + "" === "null" || api + "" === "undefined"){
  //   return res.status(400).json({
  //     code: 400,
  //     message: "Not found api",
  //     data: null
  //   }) 
  // }


  //CONCEPT (mới): mapping được cả các api dạng /api/v1/mes-recipe, trong file config.js có thể đặt key dạng "V1/MES"
  // Log nguyên bản URL
  console.log("DEBUG: originalUrl:", req.originalUrl);

  // Tách URL thành các phần tử, loại bỏ phần tử rỗng
  let urlParts = req.originalUrl.split("/").filter(part => part);
  console.log("DEBUG: urlParts:", urlParts);

  // Xử lý URL để lấy khóa ánh xạ
  let urlRouter = "";
  if (urlParts[0].toLowerCase() === "api" || urlParts[0].toLowerCase() === "apis") {
    if (urlParts.length >= 3) {
      // Lấy tối đa 2 phần tử sau 'api' hoặc 'apis' (ví dụ: v1/mes-recipe, vmes/pp)
      let keyParts = urlParts.slice(1, Math.min(3, urlParts.length));
      urlRouter = keyParts.join("/").toUpperCase();
      console.log("DEBUG: Trying urlRouter (hierarchical):", urlRouter);
      // Thử thay '-' thành '' để khớp với config
      if (!config[urlRouter]) {
        urlRouter = keyParts.join("/").replace(/-/g, "").toUpperCase();
        console.log("DEBUG: Trying urlRouter (no hyphen):", urlRouter);
      }
      // Nếu không tìm thấy, thử khóa đơn
      if (!config[urlRouter]) {
        urlRouter = urlParts[1].toUpperCase();
        console.log("DEBUG: Fallback to single key urlRouter:", urlRouter);
      }
    } else if (urlParts.length === 2) {
      // Trường hợp chỉ có /api/<key> hoặc /apis/<key>
      urlRouter = urlParts[1].toUpperCase();
      console.log("DEBUG: Single key urlRouter:", urlRouter);
    }
  } else if (urlParts[0]) {
    // Trường hợp không có 'api' hoặc 'apis'
    urlRouter = urlParts[0].toUpperCase();
    console.log("DEBUG: Non-api urlRouter:", urlRouter);
  }

  // Thay 'apis' thành 'api' trong URL
  if (urlParts[0].toLowerCase() === "apis") {
    req.originalUrl = req.originalUrl.replace(/apis/i, "api");
    console.log("DEBUG: Modified originalUrl:", req.originalUrl);
  }

  // Tìm API trong config
  let api = config[urlRouter] || "";
  console.log("DEBUG: api:", api);

  if (api == "" || api == null || api == undefined) {
    console.log("DEBUG: API not found for urlRouter:", urlRouter);
    return res.status(400).json({
      code: 400,
      message: `Not found api for ${urlRouter}`,
      data: null
    });
  }

  

  if (req.method === "GET") return forwardAPI.forwardGet(api, req, res, next);
  if (req.method === "POST") return forwardAPI.forwardPort(api, req, res, next);
  if (req.method === "PUT") return forwardAPI.forwardPut(api, req, res, next);
  
  return res.status(400).json({
    code: 400,
    message: "Api method is not supported"
  }) 
};

module.exports = {
  forwardRequest,
};
