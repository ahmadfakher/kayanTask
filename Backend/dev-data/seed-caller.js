const User = require("../model/user.model");
const {ImportToDataBase} = require("./signup-seed");

ImportToDataBase(User ,process.argv[2], process.argv[3], process.argv[4], process.argv[5]);