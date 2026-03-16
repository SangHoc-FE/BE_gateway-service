const passport = require("passport");
const JwtStrategy = require("passport-jwt").Strategy;
const LocalStrategy = require("passport-local").Strategy;
const { ExtractJwt } = require("passport-jwt");
const { JWT_SECRET } = require("../configs");

// Passport Jwt
passport.use(
    new JwtStrategy(
        {
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken("Authorization"),
            secretOrKey: JWT_SECRET,
        },
        async (payload, done) => {
            // console.log("JWT: ", payload);
            try {
                done(null, payload);
            } catch (error) {
                done(error, false);
            }
        }
    )
);

// Passport local
passport.use(
    new LocalStrategy(
        {
            usernameField: "username",
        },
        async (username, password, done) => {           
            try {
                done(null, 'quynh');
            } catch (error) {
                done(error, false);
            }
        }
    )
);
