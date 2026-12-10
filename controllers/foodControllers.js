const foodModel = require('../models/foodSchema');


const Foods = async(req,res)=>{
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err)
    {
        console.log(err)
    }
}

const Search = async (req,res)=>{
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
}

let AddNewFood =  async(req,res) => {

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
}

module.exports = {Foods,Search,AddNewFood};