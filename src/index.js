const { PrismaClient: SqlPrisma } = require('@prisma/sql-client');
const { PrismaClient: MongoPrisma } = require('@prisma/mongo-client');
const fs = require('fs').promises;
const path = require('path');

const sqlClient = new SqlPrisma();
const mongoClient = new MongoPrisma();

async function insertIntoSQL(data) {
  for (const product of data.products) {
    try {
      // Create dimensions
      const dimension = await sqlClient.dimension.create({
        data: {
          width: product.dimensions.width,
          height: product.dimensions.height,
          depth: product.dimensions.depth,
        },
      });

      // Create meta
      const meta = await sqlClient.meta.create({
        data: {
          createdAt: new Date(product.meta.createdAt),
          updatedAt: new Date(product.meta.updatedAt),
          barcode: product.meta.barcode,
          qrCode: product.meta.qrCode,
        },
      });

      // Create product with relations
      const newProduct = await sqlClient.product.create({
        data: {
          title: product.title,
          description: product.description,
          category: product.category,
          price: product.price,
          discountPercentage: product.discountPercentage,
          rating: product.rating,
          stock: product.stock,
          tags: product.tags,
          brand: product.brand,
          sku: product.sku,
          weight: product.weight,
          warrantyInformation: product.warrantyInformation,
          shippingInformation: product.shippingInformation,
          availabilityStatus: product.availabilityStatus,
          returnPolicy: product.returnPolicy,
          minimumOrderQuantity: product.minimumOrderQuantity,
          images: product.images,
          thumbnail: product.thumbnail,
          dimensionId: dimension.id,
          metaId: meta.id,
          reviews: {
            create: product.reviews.map(review => ({
              rating: review.rating,
              comment: review.comment,
              date: new Date(review.date),
              reviewerName: review.reviewerName,
              reviewerEmail: review.reviewerEmail,
            })),
          },
        },
      });

      console.log(`SQL: Inserted product ${newProduct.title}`);
    } catch (error) {
      console.error(`SQL: Error inserting product ${product.title}:`, error);
    }
  }
}

async function insertIntoMongo(data) {
  for (const product of data.products) {
    try {
      const newProduct = await mongoClient.product.create({
        data: {
          title: product.title,
          description: product.description,
          category: product.category,
          price: product.price,
          discountPercentage: product.discountPercentage,
          rating: product.rating,
          stock: product.stock,
          tags: product.tags,
          brand: product.brand,
          sku: product.sku,
          weight: product.weight,
          warrantyInformation: product.warrantyInformation,
          shippingInformation: product.shippingInformation,
          availabilityStatus: product.availabilityStatus,
          returnPolicy: product.returnPolicy,
          minimumOrderQuantity: product.minimumOrderQuantity,
          images: product.images,
          thumbnail: product.thumbnail,
          dimensions: {
            width: product.dimensions.width,
            height: product.dimensions.height,
            depth: product.dimensions.depth,
          },
          meta: {
            createdAt: new Date(product.meta.createdAt),
            updatedAt: new Date(product.meta.updatedAt),
            barcode: product.meta.barcode,
            qrCode: product.meta.qrCode,
          },
          reviews: product.reviews.map(review => ({
            rating: review.rating,
            comment: review.comment,
            date: new Date(review.date),
            reviewerName: review.reviewerName,
            reviewerEmail: review.reviewerEmail,
          })),
        },
      });

      console.log(`MongoDB: Inserted product ${newProduct.title}`);
    } catch (error) {
      console.error(`MongoDB: Error inserting product ${product.title}:`, error);
    }
  }
}

async function main() {
  try {
    // Read JSON file
    const rawData = await fs.readFile(path.join(__dirname, '../data.json'), 'utf-8');
    const data = JSON.parse(rawData);

    // Insert into both databases
    await Promise.all([
      insertIntoSQL(data),
      insertIntoMongo(data),
    ]);

    console.log('Data insertion completed.');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await sqlClient.$disconnect();
    await mongoClient.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});



// async function main() {

// //     const deletedUsers = await sqlClient.user.deleteMany();

// // console.log(`Deleted ${deletedUsers.count} users`);


// // const deletedPosts = await mongoClient.post.deleteMany();

// // console.log(`Deleted ${deletedPosts.count} posts`);


//   // Example: SQL operation
// //   const newUser = await sqlClient.user.create({
// //     data: {
// //       email: 'example@email.com',
// //       name: 'John Doe',
// //     },
// //   });
// //   console.log('SQL User created:', newUser);



//   // Example: NoSQL operation
// //   const newPost = await mongoClient.post.create({
// //     data: {
// //       title: 'Hello World',
// //       content: 'This is my first post',
// //       published: true,
// //     },
// //   });
// //   console.log('MongoDB Post created:', newPost);

//   // Clean up
//   await sqlClient.$disconnect();
//   await mongoClient.$disconnect();
// }

// main().catch((e) => {
//   console.error(e);
//   process.exit(1);
// });