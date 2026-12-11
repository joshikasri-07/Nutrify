// const app = require('./app');
// const connectDb = require('./config/db');
// require('dotenv').config();

// const startServer = ()=>{
//     connectDb();
//     app.listen(process.env.PORT,()=>{
//         console.log(`Server is running on port ${process.env.PORT}`)
//     })
// }



// startServer()


require('dotenv').config();

const app = require('./app');
const connectDb = require('./config/db');

const startServer = async () => {
    await connectDb();

    app.listen(process.env.PORT || 7777, () => {
        console.log(`Server is running on port ${process.env.PORT || 7777}`);
    });
}

startServer();


