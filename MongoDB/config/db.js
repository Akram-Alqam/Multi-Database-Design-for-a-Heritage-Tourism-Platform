const { MongoClient } = require("mongodb");
require("dotenv").config();

const client = new MongoClient(process.env.MONGO_URI);

let database = null;

async function connectDB() {
    if (!database) {
        await client.connect();
        database = client.db("HeritageTourismDB");
        console.log("MongoDB Connected Successfully");
    }

    return database;
}

async function closeDB() {
    await client.close();
    database = null;
}

module.exports = { connectDB, closeDB };
