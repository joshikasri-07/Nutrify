// const mongoose = require('mongoose');

// const connectDb = async() =>
// {
//    try
//    {
//     let data = await mongoose.connect(process.env.MONGO_URI);
//     console.log("connected to database");
//    }
//    catch(err)
//    {
//     console.log(err,"Failed to connect with Mongodb");
//    }
// }

// module.exports = connectDb;


const mongoose = require('mongoose');

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB Atlas");
    }
    catch (err) {
        console.log("Failed to connect with MongoDB:", err.message);
        process.exit(1);
    }
}

module.exports = connectDb;
