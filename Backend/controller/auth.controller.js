const User = require("../model/user.model");
const { catchAsync } = require("../utils/catchAsync");
const AppError = require("../utils/appErrors");
const { promisify } = require("util");
const { signToken } = require("../utils/signToken");
const jwt = require("jsonwebtoken")

exports.login = catchAsync(async (req, res, next) => {

    var { email, password, role } = req.body;
    // check if role is sent, if not it is patient by default
    if (!role) {
        role = "patient";
    }
    // validate that email and password are sent in request
    if (!email || !password) {
        return next(new AppError("Please provide email and password!", 400));
    }

    // find user and log in
    const userExists = await User.findOne({ email, role }, "+password");
    if (!userExists || !(await userExists.comparePassword(password))) {
        return next(new AppError("Wrong email or password", 401));
    }

    // create token after confirming login
    const token = signToken({ id: userExists._id, role: userExists.role });
    res.cookie("jwt", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    });
    res.status(201).json({
        message: "success",
        role: userExists.role
    });

});

exports.getUserData = catchAsync(async (req, res, next) => {
    const userId = req.params.id;
    let user = await User.findById(userId);
    res.status(201).json({
        message: "success",
        userDetails: user
    });
});


exports.protect = catchAsync(async (req, res, next) => {
    const token = req.cookies.jwt;
    // Get token
    if (!token) {
        return next(new AppError("You are not logged in, please login first", 401));
    }
    // Validate token
    const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);

    // Get user from token, check if its exists
    const userExists = await User.findById(decoded.id);
    if (!userExists)
        return next(new AppError("This user is no longer exists", 404));

    req.user = userExists;

    next();
});

exports.getUser = catchAsync(async (req, res) => {
    res.status(200).json({ user: { id: req.user._id, role: req.user.role } });
})