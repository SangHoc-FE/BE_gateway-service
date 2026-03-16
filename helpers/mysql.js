var config = require("../configs");
var mysql = require("mysql2/promise");
pool = mysql.createPool({
    host: config.mysql.ip,
    port: config.mysql.port,
    user: config.mysql.username,
    password: config.mysql.password,
    database: config.mysql.database,
    multipleStatements: true,
    waitForConnections: true,
    // connectionLimit: config.mysql.connLimit,
    // queueLimit: 0,
});

/*
########  ########  ######  ##     ## ##       ######## 
##     ## ##       ##    ## ##     ## ##          ##    
##     ## ##       ##       ##     ## ##          ##    
########  ######    ######  ##     ## ##          ##    
##   ##   ##             ## ##     ## ##          ##    
##    ##  ##       ##    ## ##     ## ##          ##    
##     ## ########  ######   #######  ########    ##    
*/

const queryResult = async (query) => {
    let connection = null;
    try {
        connection = await pool.getConnection();
        const result = await connection.query(query);
        connection.release();
        return result[0];
    } catch (err) {
        if(connection !== null) {
            connection.release();
        }
        console.log("ERROR MYSQL (return data - get connection): ", err);
        return false;
    }
};

/*
##    ##  #######     ########  ########  ######  ##     ## ##       ######## 
###   ## ##     ##    ##     ## ##       ##    ## ##     ## ##          ##    
####  ## ##     ##    ##     ## ##       ##       ##     ## ##          ##    
## ## ## ##     ##    ########  ######    ######  ##     ## ##          ##    
##  #### ##     ##    ##   ##   ##             ## ##     ## ##          ##    
##   ### ##     ##    ##    ##  ##       ##    ## ##     ## ##          ##    
##    ##  #######     ##     ## ########  ######   #######  ########    ##    
*/

const queriesTransaction = async (queries) => {    
    let connection = null;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        let affectedRowsCount = 0;
        let rs = [];
        for (i = 0; i < queries.length; i++) {
            if (queries[i] != "") {
                let rsNoneResult = await connection.query(queries[i]);
                rs.push(rsNoneResult);
                if (rsNoneResult.affectedRows > 0) affectedRowsCount++;
            }
        }
        await connection.commit();
        connection.release();
        return {
            stt: "OK",
            affectedRows: affectedRowsCount,
            detail: rs,
        };
    } catch (err) {
        if(connection !== null) {
            await connection.rollback();
            connection.release();
        }
        console.log("ERROR MYSQL (no data - get connection): ", err);
        return {
            stt: "NG",
            detail: [],
        };
    }
};

module.exports = {
    queryResult,
    queriesTransaction,
};
