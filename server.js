const app = require("./src/app.js");
const config = require("./src/config/config.js");

const connectDB = require("./src/config/db.js");

connectDB();

const PORT = config.port

app.listen(PORT,()=>{
    console.log(`server is running on ${PORT}`)
})