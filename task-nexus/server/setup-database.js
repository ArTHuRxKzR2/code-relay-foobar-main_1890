require('dotenv').config();
const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const adminConnection = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'ABIanu@7007',
    multipleStatements: true
});

adminConnection.connect((err) => {
    if (err) {
        console.error('❌ Error connecting to MySQL:', err.message);
        process.exit(1);
    }
    
    console.log('✅ Connected to MySQL');
    
    const sqlFile = path.join(__dirname, '..', 'database.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');
    
    adminConnection.query(sql, (err, results) => {
        if (err) {
            console.error('❌ Error executing SQL:', err.message);
            adminConnection.end();
            process.exit(1);
        }
        
        console.log('✅ Database created successfully');
        console.log('✅ Tables created successfully');
        console.log('✅ Seed data inserted');
        
        adminConnection.end(() => {
            console.log('\n🚀 Database setup complete! Ready to run the server.');
            process.exit(0);
        });
    });
});
