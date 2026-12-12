const { MongoClient } = require('mongodb');

const url = 'mongodb://127.0.0.1:27017';

const client = new MongoClient(url);

async function connectMongoDB() {
    await client.connect();

    console.log('Connected to MongoDB successfully!');

    const db = client.db('heritage_tourism');

    return db;
}

module.exports = { connectMongoDB, client };
