const oracledb = require('oracledb');
const config = require('../configs');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const getData = async (sqlCmd, isConvertCamelCase = false) => {
    if(sqlCmd === null) return null;
    if(sqlCmd === undefined) return null;
    if((sqlCmd + "").trim() === "") return null;

    let connection = null;
    try {
        connection = await oracledb.getConnection({
            user: config.oracle.username,
            password: config.oracle.password,
            connectionString: config.oracle.host
        });

        const rs = await connection.execute(sqlCmd);
        await connection.close();
        if(isConvertCamelCase){
            return convertObjListCamelCaseProp(rs.rows);
        } else{
            return rs.rows;
        }

    } catch (error) {
        if(connection != null) {
            connection.close();
        }

        console.log("ERROR ORACLE: getData() || ", error);
        return null;
    }
}

const runTransaction = async (sqlCmds) => {
    if(sqlCmds === null) return false;
    if(sqlCmds === undefined) return false;
    if(sqlCmds.length === 0) return false;

    let connection = null;
    try {
        connection = await oracledb.getConnection({
            user: config.oracle.username,
            password: config.oracle.password,
            connectionString: config.oracle.host
        });

        for (let i = 0; i < sqlCmds.length; i++) {
            const rs = await connection.execute(sqlCmds[i]);
        }
        connection.commit();
        connection.close();

        return true;

    } catch (error) {
        if(connection != null) {
            connection.rollback();
            connection.close();
        }

        console.log("ERROR ORACLE: runTransaction() || ", error);
        return false;
    }
}


function convertToCamelCase(input){
    try {
        input = input.toLowerCase();
        let output = "";
        if(input.includes("_")){
            let list = input.split("_");
            let newList = [];
            for (let i = 0; i < list.length; i++) {
                let ele = list[i];
                newList.push(`${ele.substring(0, 1).toUpperCase()}${ele.substring(1, ele.length)}`);            
            }
            output = newList.join("_");
        } else{
            output = `${input.substring(0, 1).toUpperCase()}${input.substring(1, input.length)}`
        }
        return output;        
    } catch (error) {
        console.log("ERROR get object component: convertToCamelCase(): ", error);
        return false;
    }
}

function convertObjListCamelCaseProp(inObjs){
    try {
        if(inObjs + "" === "null" || inObjs + "" === "undefined") return false;
        if(inObjs.length === 0) return false;

        let returnObjs = [];
        for (let i = 0; i < inObjs.length; i++) {
            const inObj = inObjs[i];
            let keys = Object.keys(inObj);
            let returnObj = {};
            for (let i = 0; i < keys.length; i++) {
                const kk = keys[i];
                let newKey = convertToCamelCase(kk);
                if(newKey === false) return false;
                returnObj[newKey] = inObj[kk];
            }
            returnObjs.push(returnObj);            
        }
        return returnObjs;
    } catch (error) {
        console.log("ERROR oracle sql: convertObjListCamelCaseProp(): ", error);
        return false;
    }
}


module.exports = {
    getData,
    runTransaction,
};