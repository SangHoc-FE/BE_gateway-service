const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user');
const { validateBody, validateParam, schemas } = require('../helpers');
const passport = require('passport');
require('../middlewares/passport');

// router.route('/signup').post(
//         validateBody(schemas.authSignUpSchema), 
//         UserController.signUp
//     )

router.route('/signin')
    .post(
        UserController.signIn
    )

router.route('/permission')
    .post(
        passport.authenticate('jwt', { session: false }),
        UserController.permission
    )
router.route('/addGroup')
    .post(
        // passport.authenticate('jwt', { session: false }), 
        UserController.addGroup
    )
router.route('/saveUserGroup')
    .post(
        // passport.authenticate('jwt', { session: false }), 
        UserController.saveUserGroup
    )
router.route('/updateUser')
    .post(
        // passport.authenticate('jwt', { session: false }), 
        UserController.updateUser
    )
// // những api này chỉ sử dụng cho phía master system
// router.route('/changePassword')
//     .put(
//         passport.authenticate('jwt', { session: false }),
//         UserController.changePasswordUser
//     )

// router.route('/')
//     .get(
//         passport.authenticate('jwt', { session: false }),
//         UserController.getUsers
//     )
//     .post(
//         passport.authenticate('jwt', { session: false }),
//         UserController.addUser
//     )
//     .delete(
//         passport.authenticate('jwt', { session: false }),
//         UserController.deleteUser
//     )
//     .put(
//         passport.authenticate('jwt', { session: false }),
//         UserController.updateUser
//     )

router.route('/autologin')
    .post(
        // passport.authenticate('jwt', { session: false }),
        UserController.autoLogin
    )

module.exports = router