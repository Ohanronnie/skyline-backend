import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersService } from './user/users.service';
import { UserRole, Organization } from './user/users.schema';

@Injectable()
export class BootstrapService implements OnModuleInit {
  private readonly logger = new Logger(BootstrapService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    try {
      // Only create admin user if environment variables are explicitly set
      const adminEmail = this.configService.get<string>('ADMIN_EMAIL');
      const adminPassword = this.configService.get<string>('ADMIN_PASSWORD');
      const adminName = this.configService.get<string>('ADMIN_NAME');
      const adminOrg =
        this.configService.get<string>('ADMIN_ORGANIZATION') || 'skyline';

      if (!adminEmail || !adminPassword || !adminName) {
        this.logger.warn(
          'Admin credentials not configured. Skipping admin user creation. ' +
            'Set ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, and optionally ADMIN_ORGANIZATION (skyline|skyrak) to create initial admin.',
        );
        return;
      }

      // Validate organization
      if (adminOrg !== 'skyline' && adminOrg !== 'skyrak') {
        this.logger.error(
          'ADMIN_ORGANIZATION must be either "skyline" or "skyrak". Defaulting to skyline.',
        );
      }

      // Validate password strength
      if (adminPassword.length < 12) {
        this.logger.error(
          'ADMIN_PASSWORD must be at least 12 characters long. Skipping admin creation.',
        );
        return;
      }

      const existing = await this.usersService.findByEmail(adminEmail);
      if (!existing) {
        const admin = await this.usersService.createStaff({
          name: adminName,
          email: adminEmail,
          password: adminPassword,
          role: UserRole.ADMIN,
          organization:
            adminOrg === 'skyrak' ? Organization.SKYRAK : Organization.SKYLINE,
        });

        // Auto-verify admin email
        admin.emailVerified = true;
        admin.emailVerificationToken = null;
        admin.emailVerificationExpires = null;
        await admin.save();

        this.logger.log(
          `Created admin user: ${adminEmail} for ${adminOrg} organization (email auto-verified)`,
        );
      } else {
        this.logger.log('Admin user already exists');
      }
    } catch (err) {
      this.logger.error('Bootstrap failed', err as any);
    }
  }
}
