const axios = require('axios');
const config = require('../configs/index');
const { getIO } = require('../sockets');

const sendRecipeToMachineGateway = async (req, res, next) => {
    console.log(new Date() + ` || Send recipe to machine gateway service: ${JSON.stringify(req.body)}`);
    console.log("===============================: ", req.params.Auto_Recipe_Machine_Type);
    console.log("===============================: ", JSON.stringify(req.body));

    axios.post(`http://${req.body.Machine_Gateway_Ip}:${req.body.Machine_Gateway_Api_Port}/autoRecipe/send/${req.params.Auto_Recipe_Machine_Type}`, req.body)
    .then(function (response){
        console.log("........................... ", JSON.stringify(response));
        const rs = response.data;
        return res.status(rs.code === 222 ? 400 : rs.code).json({
            code: rs.code === 222 ? 400 : rs.code,
            message: rs.message,
            data: rs.data
        })
    })
    .catch(function (error) {
        console.log("auto recipe: *************************************: ", JSON.stringify(error));
        return res.status(200).json({
            code: 400,
            message: "auto recipe, send data to machine gateway was failed",
            data: null
        })
    });
}

const getMachines = async (req, res, next) => {
    console.log(new Date() + " || machine recipe - machine gateway get machines: " + req.params.Machine_Gateway_Id);
    axios.get(`${config.MES}/api/mes/ProductionData/recipe/machine/${req.params.Machine_Gateway_Id}`)
    .then(function (response){
        const rs = response.data;
        return res.status(rs.code === 222 ? 400 : rs.code).json({
            code: rs.code === 222 ? 400 : rs.code,
            message: rs.message,
            data: rs.data
        })
    })
    .catch(function (error) {
        console.log("auto recipe: ", error);
        return res.status(400).json({
            code: 400,
            message: "could not get machines"
        })
    });
}

const sendRecipeStatus = async (req, res, next) => {
    console.log(new Date() + " || machine recipe: save response status ++++++++++++++++++++++++++++" + JSON.stringify(req.body));
    axios.post(`${config.MES}/api/mes/ProductionData/recipe/status`, req.body)
    .then(function (response){
        const rs = response.data;
        return res.status(rs.code === 222 ? 400 : rs.code).json({
            code: rs.code === 222 ? 400 : rs.code,
            message: rs.message,
            data: rs.data
        })
    })
    .catch(function (error) {
        console.log("machine recipe - save response status: ", error);
        return res.status(400).json({
            code: 400,
            message: "machine recipe: could not save response staus recipe"
        })
    });
}

//Socket io
const notifyLoadProductionData = async (req, res, next) => {
    console.log(new Date() + " || machine recipe: notify load production data ++++++++++++++++++++++++++++" + JSON.stringify(req.body));
    try {
        const io = getIO();
        if (io == null) {
            return res.status(400).json({
                code: 400,
                message: "machine recipe: could not get socket ID"
            });
        }

        // thông báo về client để client tự động render lại dữ liệu mới nhất
        io.emit('notifyLoadProductionData', 1); 
        
        res.status(200).send({
            code: 200,
            message: "Send notification to client successfully",
            data: null
        });
    } catch (error) {
        console.log("machine recipe - notify load production data response status: ", error);
        return res.status(400).json({
            code: 400,
            message: "machine recipe: could not send notifications to client"
        })
    }
}

module.exports = {
    sendRecipeToMachineGateway,
    getMachines,
    sendRecipeStatus,
    notifyLoadProductionData
};