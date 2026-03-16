const axios = require("axios");

const forwardPort = async (api, req, res, next) => {
  console.info(`POST: ${api}${req.originalUrl}`);
  console.log(req.body);
  axios
    .post(`${api}${req.originalUrl}`, req.body)
    .then(function (response) {
      const rs = response.data;
      console.log(api, rs);
      if(rs.code == 400)
        res.status(400);
      return res.json(rs);
    })
    .catch(function (error) {
      console.log("dynamic api: ", error);
      return res.status(400).json({
        code: 400,
        message: `${api} no response`,
      });
    });
};

const forwardPut = async (api, req, res, next) => {
  console.info(`PUT: ${api}${req.originalUrl}`);
  console.log(req.body);
  axios
    .put(`${api}${req.originalUrl}`, req.body)
    .then(function (response) {
      const rs = response.data;
      console.log(api, rs);
      if(rs.code == 400)
        res.status(400);
      return res.json(rs);
    })
    .catch(function (error) {
      console.log("dynamic api: ", error);
      return res.status(400).json({
        code: 400,
        message: `${api} no response`,
      });
    });
};

const forwardGet = async (api, req, res, next) => {
  console.info(`GET: ${api}${req.originalUrl}`);
  console.log(req.query);

  axios
    .get(`${api}${req.originalUrl}`, req.body)
    .then(function (response) {
      const rs = response.data;
      console.log(api, rs);
      if(rs.code == 400)
        res.status(400);
      return res.json(rs);
    })
    .catch(function (error) {
      console.log("dynamic api: ", error);
      return res.status(400).json({
        code: 400,
        message: `${api} no response`,
      });
    });
};

module.exports = {
  forwardPort,
  forwardPut,
  forwardGet,
};
