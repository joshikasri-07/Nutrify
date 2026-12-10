const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema')



const Register = (req,res)=>{
    let userCred = req.body;
    try{
        bcrypt.hash(userCred.password,10,async(err,hpass)=>{
            if(hpass)
            {
                userCred.password = hpass;
                let data = await userModel.create(userCred);
                res.status(201).send({"message" : " registered successfully"})
            }
        })
       
    }
    catch(err){
        console.log(err)
    }
}


const login = async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await userModel.findOne({email:userCred.email})
        if(!data)
        {
            res.send({"message" : "user not found"})
        }
        else
        {
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(success)
                {
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_key,(err,token)=>{
                        res.send({"message":"user login successful","token" : token})
                    })
                }
                else{
                    res.send({"message":"token not generated"})
                }
            })
        }

    }
    catch(err){
        console.log(err)
    }
}

module.exports = {login,Register};