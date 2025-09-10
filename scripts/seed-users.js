const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module');
const { UserSeeder } = require('../dist/database/seeders/user.seeder');

async function seedUsers() {
  console.log('🌱 Starting user seeder...\n');
  
  try {
    const app = await NestFactory.createApplicationContext(AppModule);
    const userSeeder = app.get(UserSeeder);
    
    const result = await userSeeder.seed();
    
    console.log(`\n✅ User seeding completed successfully!`);
    console.log(`📊 Final Results: ${result.created} created, ${result.skipped} skipped, ${result.total} total`);
    
    await app.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ User seeding failed:', error);
    process.exit(1);
  }
}

seedUsers();
