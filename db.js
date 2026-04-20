const { Pool } = require('pg');
require('dotenv').config();

// Conexão com o banco de dados de usuários (Novo: crm_db)
const userPool = new Pool({
  connectionString: process.env.DATABASE_URL_USERS,
  ssl: { rejectUnauthorized: false }
});

// Conexão com o banco de dados de leads da Landing Page (Existente: postgre)
const leadsPool = new Pool({
  connectionString: process.env.DATABASE_URL_LEADS,
  ssl: { rejectUnauthorized: false }
});

async function ensureSchema() {
  const client = await userPool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "session" (
        "sid" varchar NOT NULL COLLATE "default",
        "sess" json NOT NULL,
        "expire" timestamp(6) NOT NULL
      ) WITH (OIDS=FALSE);

      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'session_pkey') THEN
          ALTER TABLE "session" ADD CONSTRAINT "session_pkey" PRIMARY KEY ("sid") NOT DEFERRABLE INITIALLY IMMEDIATE;
        END IF;
      END $$;
    `);
  } finally {
    client.release();
  }
}

async function testConnections() {
  try {
    // Testa banco de usuários
    await userPool.query('SELECT NOW()');
    console.log('✅ Conexão com crm_db (Usuários) estabelecida.');
    
    // Testa banco de leads da Landing Page
    await leadsPool.query('SELECT NOW()');
    console.log('✅ Conexão com postgre (Leads) estabelecida.');
  } catch (err) {
    throw new Error(`Falha crítica na conexão com os bancos: ${err.message}`);
  }
}

module.exports = {
  userDb: userPool,
  leadsDb: leadsPool,
  ensureSchema,
  testConnections
};
