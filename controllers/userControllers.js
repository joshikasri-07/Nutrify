const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema')


// const Register = (req,res)=>{
//     let userCred = req.body;
//     try{
//         bcrypt.hash(userCred.password,10,async(err,hpass)=>{
//             if(hpass)
//             {
//                 userCred.password = hpass;
//                 let data = await userModel.create(userCred);
//                 res.status(201).send({"message" : " registered successfully"})
//             }
//         })
       
//     }
//     catch(err){
//         console.log(err)
//     }
// }


// const login = async(req,res)=>{
//     let userCred = req.body;
//     try{
//         let data = await userModel.findOne({email:userCred.email})
//         if(!data)
//         {
//             res.send({"message" : "user not found"})
//         }
//         else
//         {
//             bcrypt.compare(userCred.password,data.password,(err,success)=>{
//                 if(success)
//                 {
//                     jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_key,(err,token)=>{
//                         res.send({"message":"user login successful","token" : token})
//                     })
//                 }
//                 else{
//                     res.send({"message":"token not generated"})
//                 }
//             })
//         }

//     }
//     catch(err){
//         console.log(err)
//     }
// }


// const login = async(req,res)=>{
//     let userCred = req.body;

//     try{
//         console.log("Database:", userModel.db.name);
// console.log("Collection:", userModel.collection.name);
// console.log("Email received:", userCred.email);
//         let data = await userModel.findOne({email:userCred.email});

//         if(!data)
//         {
//             return res.status(404).send({"message" : "user not found"});
//         }
//         else
//         {
//             let success = await bcrypt.compare(userCred.password,data.password);

//             if(success)
//             {
//                 jwt.sign(
//                     {id:data._id,role:data.role,email:data.email},
//                     process.env.secret_key,
//                     (err,token)=>{
//                         if(err){
//                             return res.status(500).send({"message":"Token generation failed"});
//                         }

//                         res.send({
//                             "message":"user login successful",
//                             "token" : token
//                         });
//                     }
//                 );
//             }
//             else{
//                 return res.status(401).send({"message":"Invalid password"});
//             }
//         }
//     }
//     catch(err){
//         console.log(err);
//         res.status(500).send({"message":"Login failed"});
//     }
// }





// 



const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');

// REGISTER
const Register = async (req, res) => {
    try {
        let userCred = req.body;

        const email = userCred.email.trim().toLowerCase();

        const existingUser = await userModel.findOne({ email });

        if (existingUser) {
            return res.status(409).send({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(
            userCred.password,
            10
        );

        userCred.email = email;
        userCred.password = hashedPassword;

        await userModel.create(userCred);

        console.log("Registration database:", userModel.db.name);
        console.log("Registration collection:", userModel.collection.name);
        console.log("Registered email:", email);

        return res.status(201).send({
            message: "Registered successfully"
        });

    } catch (err) {
        console.log("Registration error:", err);

        return res.status(500).send({
            message: "Registration failed",
            error: err.message
        });
    }
};


// LOGIN
const login = async (req, res) => {
    try {
        const email = req.body.email.trim().toLowerCase();

        console.log("Login database:", userModel.db.name);
        console.log("Login collection:", userModel.collection.name);
        console.log("Login email:", email);

        const data = await userModel.findOne({ email });

        console.log("User found:", !!data);

        if (!data) {
            return res.status(404).send({
                message: "User not found"
            });
        }

        const success = await bcrypt.compare(
            req.body.password,
            data.password
        );

        if (!success) {
            return res.status(401).send({
                message: "Incorrect password"
            });
        }

        const token = jwt.sign(
            {
                id: data._id,
                role: data.role,
                email: data.email
            },
            process.env.secret_key
        );

        return res.status(200).send({
            message: "User login successful",
            token: token
        });

    } catch (err) {
        console.log("Login error:", err);

        return res.status(500).send({
            message: "Login failed",
            error: err.message
        });
    }
};

module.exports = { login, Register };

