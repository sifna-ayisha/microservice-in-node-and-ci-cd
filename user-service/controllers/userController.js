const User=require('../models/user');

exports.createUser = async(req, res, sendJSON) => {
    try{
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });
    if(user){
        return sendJSON(res, 400, { message: "User already exists" });
    }
    user = new User({ name, email, password });
    await user.save();
    sendJSON(res, 201, { message: "User created successfully", user });
    }catch(err){
        console.log("err", err);
        sendJSON(res, 500, { message: "Server error" });
    }
};

exports.login = async(req, res, sendJSON) => {
    try{
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if(!user){
        return sendJSON(res, 400, { message: "Invalid credentials" });
    }
    const isMatch = await user.comparePassword(password);
    if(!isMatch){
        return sendJSON(res, 400, { message: "Invalid password" });
    }
    sendJSON(res, 200, { message: "Login successful", user });
    }catch(err){
        sendJSON(res, 500, { message: "Server error" });
    }
};

