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
    // await client.connect();


    //USER-COLLECTION
    const usersCollection = client.db('lostAndTrace').collection('users');

    //POSTS-COLLECTION
    const postsCollection = client.db('lostAndTrace').collection('posts');

    //RECOVERY-COLLECTION
    const recoveryCollection = client.db('lostAndTrace').collection('recovery');
    
    //FEEDBACK-COLLECTION
    const feedbackCollection = client.db('lostAndTrace').collection('feedback');




    //USERS-API//================================

    //GET ALL USERS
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

    //GET SINGLE USER BY EMAIL
    app.get('/users', async (req, res) => {
      const email = req.query.email;
      if (!email) {
        return res.status(400).send({ error: "Email query is required" });
      }

      const user = await usersCollection.findOne({ email });
      if (user) {
        res.send(user);
      } else {
        res.status(404).send({ message: 'User not found' });
      }
    });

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



    //POSTS-API//================================

    //CREATE POST
    app.post('/posts', async (req, res) => {
      const newPosts = req.body;
      const result = await postsCollection.insertOne(newPosts);
      res.send(result);
    })

    //GET ALL POSTS & GET EMAIL & GET SORT BY DATE
    app.get('/posts', async (req, res) => {
      const { email, status } = req.query;

      const filter = {};

      if (email) {
        filter.email = email;
      }

      if (status === "recovered") {
        filter.status = "recovered";
      }

      // 👇 Handle active tab: status should NOT be 'recovered' or undefined
      if (status === "active") {
        filter.$or = [
          { status: { $exists: false } }, // status field missing
          { status: { $ne: "recovered" } } // status not recovered
        ];
      }

      try {
        const result = await postsCollection
          .find(filter)
          .sort({ creationTime: -1 }) // Or use 'date' if that's your field
          .toArray();

        res.send(result);
      } catch (error) {
        console.error("Error fetching posts:", error);
        res.status(500).send({ error: "Failed to fetch posts" });
      }
    });



    //GET SHOW THE HOME SECTION IN  THE 6 POST CARD IN LATEST DATE SORTING ORDER DESCENDING
    app.get('/posts/latest', async (req, res) => {
      const result = await postsCollection.find().sort({ creationTime: -1 }).limit(8).toArray();
      res.send(result);
    })

    //GET POST BY ID
    app.get('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const post = await postsCollection.findOne({ _id: new ObjectId(id) });
      if (post) {
        res.send(post);
      } else {
        res.status(404).send({ message: 'Post not found' });
      }
    })


    //UPDATE POST STATUS
    app.put('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const updatePost = req.body;
      const result = await postsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatePost }
      );
      res.send(result);
    });

   

    //PATCH POST
    app.patch('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const updatePost = req.body;
      const result = await postsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatePost }
      );
      res.send(result);
    });

     //DELETE POST
    app.delete('/posts/:id', async (req, res) => {
      const id = req.params.id;
      const result = await postsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });




    //RECOVERY-API//================================

    //RECOVERY POST-API
    app.post("/recovery-post", async (req, res) => {

      try {
        const recoveryPost = req.body;

        const result = await recoveryCollection.insertOne(recoveryPost);

        //UPDATE POST STATUS TO RECOVERED
        const updateResult = await postsCollection.updateOne(
          { _id: new ObjectId(recoveryPost.postId) },
          { $set: { status: "recovered" } }
        );

        res.send({ success: true, message: "Post recovered successfully!", result });
      } catch (error) {
        console.log(error);
        res.status(500).send({ success: false, error: error.message });
      }
    });

    //GET RECOVERY POST API
    app.get('/recovery-post', async (req, res) => {
      const result = await recoveryCollection.find().toArray();
      res.send(result);
    })


    
    //FEEDBACK-API//================================

    //FEEDBACK POST-API
    app.post("/feedback", async (req, res) => {
      try {
        const feedback = req.body;
        const result = await feedbackCollection.insertOne(feedback);
        res.send(result);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Failed to save feedback" });
      }
    });

    //GET FEEDBACK POST API
    app.get('/feedback', async (req, res) => {
      const result = await feedbackCollection.find().toArray();
      res.send(result);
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

