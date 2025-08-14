# BackEnd Task Solution

This repository contains a full-stack solution for a product catalog application with a Node.js backend using Express and Prisma, a frontend HTML page, and encryption for secure data transfer. The application manages product data in both PostgreSQL (SQL) and MongoDB (NoSQL) databases.

## How to Set Up and Run the Solution

### Prerequisites

- Node.js (v14.x or higher)
- PostgreSQL (cloud instance)
- MongoDB (cloud instance)


### Installation

- **Clone the Repository**:

  ```
  git clone https://github.com/Aryan-Khunteta/BackEnd-Task.git
  cd BackEnd-Task
  ```
- **Install Dependencies**:

  ```
  npm install
  ```
- **Configure Environment Variables**:
  - Create a `.env` file in the root directory with the following content:

    ```
    PORT = 5000
    
    NODE_ENV=development
    
    DATABASE_URL_SQL="postgresql://user:password@your-postgres-cloud-host/mydatabase"
    
    DATABASE_URL_MONGO="mongodb+srv://user:password@your-mongo-cluster/mydatabase?retryWrites=true&w=majority&appName=Cluster0"
    ```

  - Replace `user`, `password`, `your-postgres-cloud-host`, `your-mongo-cluster`, and `mydatabase` with your cloud instance credentials and host details.

- **Set Up Cloud Databases**:

  - Ensure your PostgreSQL and MongoDB cloud instances are running and accessible.

  - Generate Prisma clients and apply the schema:

    ```
    npm run prisma:generate
    npx prisma migrate dev --schema=prisma-sql/schema.prisma --name init
    npx prisma db push --schema=prisma-mongo/schema.prisma
    ```

- **Insert Sample Data**:
- Run the data insertion script:
    ```
    node src/index.js
    ```
- **Start the Server**:

  ```
  npm run start
  ```
- **Access the Application**:
  - Open a browser and navigate to `http://localhost:5000`.
  - Click the "All Products" tab to view the data.

### Troubleshooting

- If the server fails to start, check the terminal for errors (e.g., database connection issues).
- Ensure the `public` directory contains `index.html` and the databases are populated.

## Approach to Encryption and Data Flow

### Encryption

- **Backend Encryption**: The backend uses the Node.js `crypto` module with AES-256-CBC to encrypt the entire JSON response containing product data before sending it to the frontend. A 32-byte encryption key and a random IV (initialization vector) are used for each request, ensuring the data is not visible in plain text in the browser's Network tab.
- **Sensitive Data Hashing**: The `bcryptjs` library hashes sensitive fields like `reviewerEmail` both in the database and API response, making them irreversible for added security.
- **Frontend Decryption**: The frontend uses the `crypto-js` library to decrypt the AES-encrypted data using the same key, converting it back to a human-readable format for display.

### Data Flow

- **Backend**:
  - Prisma Clients query data from PostgreSQL and MongoDB.
  - Sensitive fields are hashed with `bcryptjs`.
  - The data is encrypted with AES and sent as a `{ encrypted: "iv:encrypted" }` JSON response.
- **Frontend**:
  - Fetches encrypted data via `fetch` from `/products/sql`, `/products/mongo`, or `/products/all`.
  - Decrypts the data and renders it in a grid of product cards with details (title, price, reviews, etc.).
  - Handles errors and displays them if the fetch or decryption fails.

