const mongoose = require("mongoose");

const dbConnect = () => {
    mongoose.connect(process.env.database_URL);
}