import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { Client } from '../models/client.model';

@Injectable()
export class ClientSeeder {
  constructor(
    @InjectModel(Client)
    private clientModel: typeof Client,
  ) {}

  async seed() {
    const clients = [
      { name: 'Alice Johnson', email: 'alice.johnson@email.com', phone: '555-0101', externalId: 'seed_001' },
      { name: 'Bob Smith', email: 'bob.smith@email.com', phone: '555-0102', externalId: 'seed_002' },
      { name: 'Carol Davis', email: 'carol.davis@email.com', phone: '555-0103', externalId: 'seed_003' },
      { name: 'David Wilson', email: 'david.wilson@email.com', phone: '555-0104', externalId: 'seed_004' },
      { name: 'Emma Brown', email: 'emma.brown@email.com', phone: '555-0105', externalId: 'seed_005' },
      { name: 'Frank Miller', email: 'frank.miller@email.com', phone: '555-0106', externalId: 'seed_006' },
      { name: 'Grace Lee', email: 'grace.lee@email.com', phone: '555-0107', externalId: 'seed_007' },
      { name: 'Henry Taylor', email: 'henry.taylor@email.com', phone: '555-0108', externalId: 'seed_008' },
      { name: 'Ivy Anderson', email: 'ivy.anderson@email.com', phone: '555-0109', externalId: 'seed_009' },
      { name: 'Jack Thomas', email: 'jack.thomas@email.com', phone: '555-0110', externalId: 'seed_010' },
      { name: 'Kate Jackson', email: 'kate.jackson@email.com', phone: '555-0111', externalId: 'seed_011' },
      { name: 'Liam White', email: 'liam.white@email.com', phone: '555-0112', externalId: 'seed_012' },
      { name: 'Maya Harris', email: 'maya.harris@email.com', phone: '555-0113', externalId: 'seed_013' },
      { name: 'Noah Martin', email: 'noah.martin@email.com', phone: '555-0114', externalId: 'seed_014' },
      { name: 'Olivia Garcia', email: 'olivia.garcia@email.com', phone: '555-0115', externalId: 'seed_015' },
      { name: 'Paul Martinez', email: 'paul.martinez@email.com', phone: '555-0116', externalId: 'seed_016' },
      { name: 'Quinn Robinson', email: 'quinn.robinson@email.com', phone: '555-0117', externalId: 'seed_017' },
      { name: 'Rachel Clark', email: 'rachel.clark@email.com', phone: '555-0118', externalId: 'seed_018' },
      { name: 'Samuel Rodriguez', email: 'samuel.rodriguez@email.com', phone: '555-0119', externalId: 'seed_019' },
      { name: 'Tina Lewis', email: 'tina.lewis@email.com', phone: '555-0120', externalId: 'seed_020' },
    ];

    let createdCount = 0;
    let skippedCount = 0;

    for (const clientData of clients) {
      try {
        // Check if client already exists by email or externalId
        const existingClient = await this.clientModel.findOne({
          where: {
            [Op.or]: [
              { email: clientData.email },
              { externalId: clientData.externalId }
            ]
          }
        });

        if (!existingClient) {
          await this.clientModel.create(clientData as any);
          createdCount++;
          console.log(`✓ Created client: ${clientData.name}`);
        } else {
          skippedCount++;
          console.log(`⚠ Skipped existing client: ${clientData.name}`);
        }
      } catch (error) {
        console.error(`✗ Error creating client ${clientData.name}:`, error.message);
      }
    }

    console.log(`\nSeeder Summary:`);
    console.log(`- Created: ${createdCount} clients`);
    console.log(`- Skipped: ${skippedCount} existing clients`);
    console.log(`- Total processed: ${clients.length} clients`);

    return { created: createdCount, skipped: skippedCount, total: clients.length };
  }
}
