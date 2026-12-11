const jwt = require('jsonwebtoken');

const middleware = (req,res,next)=>{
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

const adminMiddleware = (req,res,next)=>{
    if(req.user.role != "admin"){
        res.status(401).send("only admins are allowed")
    }
    else{
        next()
    }
}



module.exports = {middleware,adminMiddleware};