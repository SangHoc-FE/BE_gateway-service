const express = require('express');
const router = express.Router();
const machineRecipeController = require('../controllers/machineRecipe');
const passport = require('passport');
require('../middlewares/passport');



// mes-service truyền recipe tới machine-gateway-service
router.route('/send/:Auto_Recipe_Machine_Type')
    .post(
        // passport.authenticate('jwt', { session: false }),
        machineRecipeController.sendRecipeToMachineGateway  
    )

// machine-gateway-service lấy danh sách máy từ mes-service
router.route("/machines/:Machine_Gateway_Id")
    .get(
        // passport.authenticate('jwt', { session: false }), 
        machineRecipeController.getMachines
    )

    // machine-gateway-service gửi recipe status cho mes-service
router.route('/status')
    .post(
        // passport.authenticate('jwt', { session: false }),
        machineRecipeController.sendRecipeStatus  
    )

// AUTO-RECIPE: màn hình luân chuyển, nhận thông báo từ MES SERVICE các thay đổi trong quy trình sản xuất
router.route('/notifyLoadProductionData')
    .post(
        // passport.authenticate('jwt', { session: false }),
        machineRecipeController.notifyLoadProductionData  
    )




module.exports = router