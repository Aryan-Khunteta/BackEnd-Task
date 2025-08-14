const express = require("express");
const { PrismaClient: SqlPrisma } = require('@prisma/sql-client');
const { PrismaClient: MongoPrisma } = require('@prisma/mongo-client');
const crypto = require('crypto');
const path = require('path'); 
const cors = require('cors');

const app = express();
require('dotenv').config();
const PORT = process.env.PORT || 5000;

// Encryption key (in production, store securely in environment variables)
const ENCRYPTION_KEY = 'MySuperSecretKey1234567890123456'; // Must be 32 bytes for AES-256
const IV_LENGTH = 16; // For AES

// Initialize Prisma Clients
const sqlClient = new SqlPrisma();
const mongoClient = new MongoPrisma();


// Middleware to parse JSON requests 
app.use(express.json());
// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, '../public')));
app.use(cors());


app.get('/', (req, res) => {
    res.send("Hello World!")
})


// Function to encrypt data
function encrypt(data) {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
  let encrypted = cipher.update(JSON.stringify(data));
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}



// Endpoint to fetch products from PostgreSQL (SQL)
app.get('/products/sql', async (req, res) => {
  try {
    const products = await sqlClient.product.findMany({
      include: {
        dimensions: true,  // Fetch related dimensions
        meta: true,        // Fetch related meta
        reviews: true,     // Fetch related reviews
      },
    });
    const encryptedData = encrypt(products);
    res.json({encrypted : encryptedData});
  } catch (error) {
    console.error('Error fetching from SQL:', error);
    res.status(500).json({ error: 'Failed to fetch products from SQL database' });
  }
});



// Endpoint to fetch products from MongoDB (NoSQL)
app.get('/products/mongo', async (req, res) => {
  try {
    const products = await mongoClient.product.findMany();
    const encryptedData = encrypt(products);
    res.json({encrypted : encryptedData});
  } catch (error) {
    console.error('Error fetching from MongoDB:', error);
    res.status(500).json({ error: 'Failed to fetch products from MongoDB' });
  }
});



// Optional: Combined endpoint to fetch from both databases
app.get('/products/all', async (req, res) => {
  try {
    const [sqlProducts, mongoProducts] = await Promise.all([
      sqlClient.product.findMany({
        include: {
          dimensions: true,
          meta: true,
          reviews: true,
        },
      }),
      mongoClient.product.findMany(),
    ]);
    const encryptedData = encrypt({ sql: sqlProducts, mongo: mongoProducts }); 
    res.json({encrypted : encryptedData});
  } catch (error) {
    console.error('Error fetching from both:', error);
    res.status(500).json({ error: 'Failed to fetch products from databases' });
  }
});


// Graceful shutdown
process.on('SIGTERM', async () => {
  await sqlClient.$disconnect();
  await mongoClient.$disconnect();
  process.exit(0);
});



app.listen(PORT, () => {
    console.log(`listening on port ${PORT}`)
});