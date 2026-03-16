
const axios = require('axios');
const config = require('../../configs/index');

const GetLanguageDefault = async (req, res, next) => {
    let requestBodyData = {
        ServiceName: 'mes_core',
        ActionName: 'LanguageLoginDefault',
        Condition: req.body
    };
    axios.post(`${config.DYNAMICS}/api/dynamics`, requestBodyData)
    .then(function (response){
        const rs = response.data;
        // return res.status(rs.code === 222 ? 400 : rs.code).json({
        return res.status(rs.code !== 200 ? 400 : rs.code).json({
            // code: rs.code === 222 ? 400 : rs.code,
            code: rs.code,
            message: rs.message,
            data: rs.data
        })
    })
    .catch(function (error) {
        console.log("dynamic api: ", error);
        return res.status(400).json({
            code: 400,
            message: "could not query data"
        })
    });
}
module.exports = {
    GetLanguageDefault
};
