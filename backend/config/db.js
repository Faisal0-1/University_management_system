const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : ''
};

const DB_NAME = process.env.DB_NAME || 'university_admission_db';

let pool;

async function bootstrapDatabase() {
  try {
    console.log(`Checking connection to MySQL server at ${dbConfig.host}:${dbConfig.port}...`);
    
    // 1. Connect without selecting database
    const tempConnection = await mysql.createConnection(dbConfig);
    console.log('Successfully connected to MySQL server.');
    
    // 2. Create database if not exists
    await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\`;`);
    await tempConnection.end();
    console.log(`Database "${DB_NAME}" verified/created successfully.`);
    
    // 3. Create connection pool with database selected
    pool = mysql.createPool({
      ...dbConfig,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log(`MySQL connection pool targeting "${DB_NAME}" created successfully.`);

    // 4. Verify tables exist. If not, auto-import schema.sql
    const [tables] = await pool.query(
      `SELECT COUNT(*) as count FROM information_schema.tables WHERE table_schema = ?`,
      [DB_NAME]
    );

    if (tables[0].count === 0) {
      console.log('Database is empty. Auto-seeding tables and data from schema.sql...');
      const schemaPath = path.join(__dirname, '../../database/schema.sql');
      
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        
        // Custom simple SQL statement splitter (splits by semi-colon but ignores comments and empty lines)
        const rawStatements = schemaSql.split(';');
        
        for (let statement of rawStatements) {
          statement = statement.trim();
          if (statement.length === 0) continue;
          
          // Filter out comment lines
          const lines = statement.split('\n');
          const cleanLines = lines.filter(line => !line.trim().startsWith('--') && line.trim().length > 0);
          const cleanStatement = cleanLines.join(' ').trim();
          
          if (cleanStatement.length === 0) continue;
          
          // Skip general database commands since we are already connected inside the pool targeting DB_NAME
          if (
            cleanStatement.toLowerCase().startsWith('create database') || 
            cleanStatement.toLowerCase().startsWith('use ')
          ) {
            continue;
          }
          
          try {
            await pool.query(cleanStatement);
          } catch (stmtErr) {
            console.error('Failed to run query statement during seeding:', cleanStatement);
            console.error('Error description:', stmtErr.message);
          }
        }
        console.log('===================================================');
        console.log('🚀 DATABASE SCHEMA BOOTSTRAPPED AND SEEDED SUCCESSFULLY!');
        console.log('===================================================');
      } else {
        console.warn(`schema.sql not found at path: ${schemaPath}. Skipping automated tables configuration.`);
      }
    } else {
      console.log('Database tables already exist. Skipping seed execution.');
    }
  } catch (error) {
    console.error('===================================================');
    console.error('⚠️ DATABASE BOOTSTRAP FAILED!');
    console.error('Error Details:', error.message);
    console.error('===================================================');
  }
}

// Start database check and bootstrapping
bootstrapDatabase();

// Proxy interface to expose the connection pool asynchronously
const db = {
  query: async (sql, params) => {
    if (!pool) {
      // Small 800ms await in case initialization is still wrapping up
      await new Promise(resolve => setTimeout(resolve, 800));
      if (!pool) throw new Error('Database connection pool is not yet established.');
    }
    return pool.query(sql, params);
  },
  getConnection: async () => {
    if (!pool) {
      await new Promise(resolve => setTimeout(resolve, 800));
      if (!pool) throw new Error('Database connection pool is not yet established.');
    }
    return pool.getConnection();
  }
};

module.exports = db;
