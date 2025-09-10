const { Client } = require('pg');

(async () => {
	const cfg = {
		host: process.env.DB_HOST || 'localhost',
		port: +(process.env.DB_PORT || 5432),
		user: process.env.DB_USER || 'postgres',
		password: process.env.DB_PASSWORD || 'root1234',
		database: 'postgres',
	};
	const dbName = process.env.DB_NAME || 'virtual-wellness';
	const client = new Client(cfg);
	try {
		await client.connect();
		console.log('Connected to Postgres');
		try {
			await client.query(`CREATE DATABASE "${dbName}"`);
			console.log(`Database created: ${dbName}`);
		} catch (e) {
			if (e && e.code === '42P04') {
				console.log(`Database already exists: ${dbName}`);
			} else {
				console.error('Create DB failed:', e.message);
				process.exitCode = 1;
			}
		}
	} catch (err) {
		console.error('Connection failed:', err.message);
		process.exitCode = 1;
	} finally {
		await client.end().catch(() => {});
	}
})();
