const { JWT_SECRET, jwt } = require('../configs');
const JWT = require('jsonwebtoken');
const axios = require('axios');
const config = require('../configs/index');

const encodedToken = (userID) => {
    return JWT.sign({
        iss: jwt.iss,
        sub: userID,
        iat: new Date().getTime(),
        exp: new Date().setDate(new Date().getDate() + jwt.exp)
    }, JWT_SECRET)
}

const signIn = async (req, res, next) => {
    console.log(new Date() + " || Login");
    axios.post(`${config.USER}/user/signin`, {
        username: req.body.username,
        password: req.body.password
    })
        .then(async function (response) {  
         
            return res.status(200).json(response.data);
        })
        .catch(function (error) {
            console.log("USER - LOGIN: ", error);
            return res.status(400).json({
                code: 400,
                message: "login was failed"
            })
        });
};

const permission = async (req, res, next) => {
    console.log(new Date() + " || Permission");
    axios.post(`${config.USER}/user/permission`, req.body)
        .then(async function (response) {           
            if (response.data.code === 400) {
                return res.status(400).json({
                    code: 400,
                    message: response.data.message
                })
            }
            return res.status(200).json(response.data);
        })
        .catch(function (error) {
            console.log("USER - permission: ", error);
            return res.status(400).json({
                code: 400,
                message: "save permission was failed."
            })
        });
};
const saveUserGroup = async (req, res, next) => {
    console.log(new Date() + " || saveUserGroup");
    axios.post(`${config.USER}/user/saveUserGroup`, req.body)
        .then(async function (response) {           
            if (response.data.code === 400) {
                return res.status(400).json({
                    code: 400,
                    message: response.data.message
                })
            }
            return res.status(200).json(response.data);
        })
        .catch(function (error) {
            console.log("USER - UserGroup: ", error);
            return res.status(400).json({
                code: 400,
                message: "save UserGroup was failed."
            })
        });
};
const addGroup = async (req, res, next) => {
    console.log(new Date() + " || addGroup");
    axios.post(`${config.USER}/user/addGroup`, req.body)
        .then(async function (response) {           
            if (response.data.code === 400) {
                return res.status(400).json({
                    code: 400,
                    message: response.data.message
                })
            }
            return res.status(200).json(response.data);
        })
        .catch(function (error) {
            console.log("USER - addGroup: ", error);
            return res.status(400).json({
                code: 400,
                message: "save addGroup was failed."
            })
        });
};

// const getUsers = async (req, res, next) => {
//     console.log(new Date() + " || Get users");
//     axios.get(`${config.USER}/user`)
//         .then(function (response) {
//             return res.status(200).json(response.data);
//         })
//         .catch(function (error) {
//             console.log("USER - GET: ", error);
//             return res.status(400).json({
//                 code: 400,
//                 message: "get users was failed"
//             })
//         });
// }

// const addUser = async (req, res, next) => {
//     console.log(new Date() + " || Add user");
//     axios.post(`${config.USER}/user`, req.body)
//         .then(function (response) {
//             if (response.data.code === 400) {
//                 return res.status(400).json({
//                     code: 400,
//                     message: response.data.message
//                 })
//             }
//             return res.status(200).json(response.data);
//         })
//         .catch(function (error) {
//             // if response has code = 40x or 50x => this code will be called
//             console.log("USER - ADD: ", error);
//             return res.status(400).json({
//                 code: 400,
//                 message: "add user was failed"
//             })
//         });
// }

// const deleteUser = async (req, res, next) => {
//     console.log(new Date() + " || Delete user");
//     axios.delete(`${config.USER}/user`, { data: req.body })
//         .then(function (response) {
//             return res.status(200).json(response.data);
//         })
//         .catch(function (error) {
//             console.log("USER - DELETE: ", error);
//             return res.status(400).json({
//                 code: 400,
//                 message: "delete user was failed"
//             })
//         });
// }

const updateUser = async (req, res, next) => {
    console.log(new Date() + " || Update user =========");
    axios.post(`${config.USER}/user/updateUser`, req.body)
        .then(function (response) {
            if (response.data.code === 400) {
                return res.status(400).json({
                    code: 400,
                    message: response.data.message
                })
            }
            return res.status(200).json(response.data);
        })
        .catch(function (error) {
            console.log("USER - UPDATE: ", error);
            return res.status(400).json({
                code: 400,
                message: "update user was failed"
            })
        });
}

// const changePasswordUser = async (req, res, next) => {
//     console.log(new Date() + " || change password user");
//     axios.put(`${config.USER}/user/changePassword`, req.body)
//         .then(function (response) {
//             if (response.data.code === 400) {
//                 return res.status(400).json({
//                     code: 400,
//                     message: response.data.message
//                 })
//             }
//             return res.status(200).json(response.data);
//         })
//         .catch(function (error) {
//             console.log("USER - CHANGE PASSWORD: ", error);
//             return res.status(400).json({
//                 code: 400,
//                 message: "change password user was failed"
//             })
//         });
// }

const autoLogin = async (req, res, next) => {
    console.log(new Date() + " || User - Auto login");
    axios.post(`${config.USER}/user/autologin`, req.body)
        .then(function (response) {
            if (response.data.code === 400) {
                return res.status(400).json({
                    code: 400,
                    message: response.data.message
                })
            }
            return res.status(200).json(response.data);
        })
        .catch(function (error) {
            // if response has code = 40x or 50x => this code will be called
            console.log("USER - auto login: ", error);
            return res.status(400).json({
                code: 400,
                message: "login was failed"
            })
        });    
}

module.exports = {
    signIn,
    // getUsers,
    // addUser,
    // deleteUser,
    updateUser,
    // changePasswordUser,
    autoLogin,
    permission,
    addGroup,
    saveUserGroup
};
