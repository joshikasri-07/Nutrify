const trackModel = require('../models/trackSchema');

const myTrack = async(req,res)=>{
  let id = req.params.id;
  try{
    let data = await trackModel.find({userId : id})
    res.status(200).send(data)
  }
  catch{
    res.status(500).send({"message":"Server failed to load"})
    console.log(err)
  }
}

const myTrackDate = async(req,res)=>{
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
}

const addFoodTrack = async(req,res)=>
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
}

module.exports={addFoodTrack,myTrack,myTrackDate};

