//1.
const express = require('express')
//2.
const mongoose = require('mongoose');
//3.
const bcrypt = require('bcrypt');
//4.
const jwt = require('jsonwebtoken');
//8.use the model exported in Userschema.js
const userModel = require('./Schemas/userSchema')
//13.connect foodschema.js
const foodModel  = require('./Schemas/foodSchema')

const trackModel = require('./Schemas/trackSchema')
require('dotenv').config();

const helmet = require('helmet')
const limiter = require('express-rate-limit')

const cors = require('cors')

//5.creating a server
const app = express();
//9.get data user
app.use(express.json())
// app.use(middleware)
app.use(helmet())

app.use(cors())

const rateLimit = limiter.rateLimit({
    windowMs:5*601000,
    limit:50,
    message:"please try after 5 min"
})

app.use("/login",rateLimit)
app.use("/register",rateLimit)

//middleware
function middleware(req,res,next){
      let auth=req.headers.authorization;  //is user giveing authorization header or not
      if(!auth){
        res.status(401).send({"message":"Unauthorized user"})  //status code 401 for unauthorized user
      }
      else{ //for sending token
       let token=auth.split(" ")[1]; //for getting only token
       if(!token){ //if token not passed
        res.status(401).send({"message":"Unauthorized user"})
       }
       else{
        jwt.verify(token,process.env.secret_key,(err,success)=>{
            if(success){
                req.user = success;
                console.log(success);
                next()
            }
            else{
                res.status(401).send({"message":"invalid token"})
            }
        })
       }
      }
}

function AuthMiddleware(req,res,next){
    if(req.user.role != "admin"){
        res.status(401).send("only admins are allowed")
    }
    else{
        next()
    }
}

//10.register endpoint
app.post("/register",rateLimit,(req,res)=>{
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
})

//11.login endpoint(post = get data from client)
app.post("/login",rateLimit,async(req,res)=>{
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
})


app.get("/foods",middleware,async(req,res)=>{
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err)
    {
        console.log(err)
    }
})

//12.searching for specific food item
app.get("/foods/:name",middleware,async (req,res)=>{
        let userFood = req.params.name
        try{
            let data =  await foodModel.find({name:userFood})
            if(!data)
            {
                res.status(404).send({"message" : "food item not found"})
            }
            else{
                res.status(200).send(data)
            }
        }
        catch(err)
        {
            res.status(500).send({"message":"server failed to load"})
            console.log(err)
        }
})

//user adding food data into track

app.post("/addfoodTrack",middleware,async(req,res)=>
{
    let userData = req.body;
    try{
        let data = await trackModel.create(userData);
        res.status(201).send({"message":"Food item added to track"})
    }
     catch(err)
        {
            res.status(500).send({"message":"server failed to load"})
            console.log(err)
        }
})


//Tracking my food i have eaten
app.get("/mytrack/:id",middleware,async(req,res)=>{
  let id = req.params.id;
  try{
    let data = await trackModel.find({userId : id})
    res.status(200).send(data)
  }
  catch{
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
  }
})

//getting track data on a specific date

// app.get("/mytrack/:id/:date",async(req,res)=>{
//     let id = req.params.id;
//     let userDate = new Date(req.params.date);
//     let stringDate = userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear()
//     res.send(stringDate)
//   try{
//       let data = await trackModel.find({userId:id,date:userDate})
//        res.send(data)
//    }
//    catch(err){
//      res.status(500).send({"message":"Server failed to load"})
//      console.log(err)
//   }
// })

app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
    console.log("Route reached!");
    console.log("ID:", req.params.id);
    console.log("Date:", req.params.date);

    try {
        let data = await trackModel.find({
            userId: req.params.id,
            date: req.params.date
        });

        res.send(data);
    }
    catch(err) {
        console.log(err);
        res.status(500).send(err.message);
    }
})

app.get("/users", middleware,async (req, res) => {
    try {
        let data = await userModel.find();

        res.status(200).send(data);
    }
    catch (err) {
        console.log(err);
        res.status(500).send({
            "message": "Server failed to load"
        });
    }
});

app.post("/addfood", middleware, async(req,res) => {

    if(req.user.role !== "admin") {
        return res.status(403).send({
            "message": "Only admin can add food items"
        });
    }

    try {
        let data = await foodModel.create(req.body);

        res.status(201).send({
            "message": "Food added successfully",
            "data": data
        });
    }
    catch(err) {
        console.log(err);
        res.status(500).send({
            "message": "Server failed to add food"
        });
    }
});

//7.connecting to database
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("connected to database");
})
.catch((err)=>{
    console.log(err);
})

app.get("/test",(req,res)=>{
    res.send("Server is working");
})

//6.port number
app.listen(process.env.port,()=>{
    console.log("server start at port number 7777")
})


