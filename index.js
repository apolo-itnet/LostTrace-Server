const express = require('express');
const app = express();
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const port = process.env.PORT || 5000;

//Middleware
app.use(cors());
app.use(express.json());


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.nqjhfm8.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();


    //USER-COLLECTION
    const usersCollection = client.db('lostAndTrace').collection('users');
    const postsCollection = client.db('lostAndTrace').collection('posts');



    //USERS-API
    app.get('/users', async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    })

    //GET USER INDIVIDUALLY
    app.get('/users/:email', async (req, res) => {
      const email = req.params.email;
      const user = await usersCollection.findOne({ email: email });
      if (user) {
        res.send(user);
      } else {
        res.status(404).send({ message: 'User not found' });
      }
    })

    //CREATE USER-IN MONGODB
    app.post('/users', async (req, res) => {
      const user = req.body;

      //CHECK IF USER ALREADY EXISTS
      const existingUser = await usersCollection.findOne({ email: user.email });
      if (existingUser) {
        return res.status(409).send({ message: 'User already exists' });
      }

      const result = await usersCollection.insertOne(user);
      res.send(result);
    })

    //=============================================

    //POSTS-API

    //CREATE POST
    app.post('/posts', async (req, res) => {
      const newPosts = req.body;
      const result = await postsCollection.insertOne(newPosts);
      res.send(result);
    })

    //GET ALL POSTS
    app.get('/posts', async (req, res) => {
      const result = await postsCollection.find().toArray();
      res.send(result);
    })


    //GET POST INDIVIDUALLY
    // app.get('/posts/:id', async (req, res) => {
    //   const id = req.params.id;
    //   const post = await postsCollection.findOne({ _id: new ObjectId(id) });
    //   if (post) {
    //     res.send(post);
    //   } else {
    //     res.status(404).send({ message: 'Post not found' });
    //   }
    // })

    //GET POST BY EMAIL
    app.get('/posts/:email', async (req, res) => {
      const email = req.params.email;
      const post = await postsCollection.find({ email: email }).toArray();
      if (post) {
        res.send(post);
      } else {
        res.status(404).send({ message: 'Post not found' });
      }
    })








    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);



app.get('/', (req, res) => {
  res.send('LOST & TRACE API is running!')
})

app.listen(port, () => {
  console.log(`Lost & Trace API Server listening on port ${port}`)
})
