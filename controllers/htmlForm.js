var oracleDb = require('../helpers/oracle');
var moment = require('moment');

const getForm = async (req, res, next) => {
    let formId = req.body.Form_Id;
    console.log(new Date() + ` || Get form: formId: ${formId}`);
    try {       
        let cmdStr = `SELECT * FROM component where Form_Id = '${formId}'`;
        let componentsByObject = await oracleDb.getData(cmdStr, true);
        // console.log("=====================: ", componentsByObject);
        if(componentsByObject.length == 0){
            return res.status(400).json({
                code: 400,
                message: "could not found form id",
                data: null
            })
        }

        for (let c = 0; c < componentsByObject.length; c++) {
            let valueComponent = null;
            if(componentsByObject[c].Sql_Cmd + "" !== "" &&  componentsByObject[c].Sql_Cmd + "" !== "null" && componentsByObject[c].Sql_Cmd + "" !== "undefined"){
                valueComponent = await oracleDb.getData(componentsByObject[c].Sql_Cmd, true);
            }
            if((valueComponent + "").trim() === "null" || (valueComponent + "").trim().length === 0){
                componentsByObject[c].Value = componentsByObject[c].Value;
            } else{
                componentsByObject[c].Value = valueComponent;
            }
            delete componentsByObject[c].Sql_Cmd;                                              
        }

        return res.status(200).json({
            code: 200,
            message: "ok",
            data: componentsByObject
        })
    } catch (error) {
        console.log("ERROR get object component: ", error);
        return res.status(400).json({
            code: 400,
            message: "could not get object component"
        })
    }
}

module.exports = {
    getForm,
};
