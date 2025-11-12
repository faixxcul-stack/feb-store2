import { seedInitialData } from './server/db';

async function main() {
  try {
    await seedInitialData();
    console.log('✓ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Failed to seed database:', error);
    process.exit(1);
  }
}

main();
