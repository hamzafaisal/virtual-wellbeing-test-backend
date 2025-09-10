import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from '../models/user.model';
import { AuthService } from '../../features/auth/auth.service';

@Injectable()
export class UserSeeder {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
    private authService: AuthService,
  ) {}

  async seed() {
    const users = [
      {
        name: 'Admin User',
        email: 'admin@virtualwellness.com',
        password: 'admin123',
        role: 'admin' as const,
      },
      {
        name: 'Regular User',
        email: 'user@virtualwellness.com',
        password: 'user123',
        role: 'user' as const,
      },
    ];

    let createdCount = 0;
    let skippedCount = 0;

    for (const userData of users) {
      try {
        // Check if user already exists by email
        const existingUser = await this.userModel.findOne({
          where: { email: userData.email },
        });

        if (!existingUser) {
          const hashedPassword = await this.authService.hashPassword(userData.password);
          await this.userModel.create({
            name: userData.name,
            email: userData.email,
            password: hashedPassword,
            role: userData.role,
            isActive: true,
          } as any);
          createdCount++;
          console.log(`✓ Created user: ${userData.name} (${userData.email})`);
        } else {
          skippedCount++;
          console.log(`⚠ Skipped existing user: ${userData.name} (${userData.email})`);
        }
      } catch (error) {
        console.error(`✗ Error creating user ${userData.name}:`, error.message);
      }
    }

    console.log(`\nUser Seeder Summary:`);
    console.log(`- Created: ${createdCount} users`);
    console.log(`- Skipped: ${skippedCount} existing users`);
    console.log(`- Total processed: ${users.length} users`);

    return { created: createdCount, skipped: skippedCount, total: users.length };
  }
}
