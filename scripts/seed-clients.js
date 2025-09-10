const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module');
const { ClientSeeder } = require('../dist/database/seeders/client.seeder');

async function seedClients() {
  console.log('🌱 Starting client seeder...\n');
  
  try {
    const app = await NestFactory.createApplicationContext(AppModule);
    const clientSeeder = app.get(ClientSeeder);
    
    const result = await clientSeeder.seed();
    
    console.log(`\n✅ Seeding completed successfully!`);
    console.log(`📊 Final Results: ${result.created} created, ${result.skipped} skipped, ${result.total} total`);
    
    await app.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedClients();
