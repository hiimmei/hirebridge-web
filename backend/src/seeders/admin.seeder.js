require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB, sequelize } = require('../config/db.config');
const User = require('../models/user.model');
const passwordUtil = require('../utils/password.util');

const hashPassword =
  typeof passwordUtil.hashPassword === 'function'
    ? passwordUtil.hashPassword
    : async (plainPassword) => bcrypt.hash(plainPassword, 10);

const seedDefaultAccounts = async () => {
  try {
    await connectDB();

    const defaultPassword = await hashPassword('HireBridge@2026');

    const defaultUsers = [
      {
        email: 'admin@hirebridge.vn',
        password: defaultPassword,
        full_name: 'System Admin',
        role: 'ADMIN',
        is_active: true,
      },
      {
        email: 'consultant@hirebridge.vn',
        password: defaultPassword,
        full_name: 'Tran Thi Tu Van',
        role: 'CONSULTANT',
        is_active: true,
      },
      {
        email: 'employer@hirebridge.vn',
        password: defaultPassword,
        full_name: 'Cong Ty Cong Nghe ABC',
        role: 'EMPLOYER',
        is_active: true,
      },
      {
        email: 'candidate@hirebridge.vn',
        password: defaultPassword,
        full_name: 'Nguyen Van Ung Vien',
        role: 'CANDIDATE',
        is_active: true,
      },
    ];

    for (const userData of defaultUsers) {
      const [user, created] = await User.findOrCreate({
        where: { email: userData.email },
        defaults: userData,
      });

      if (!created) {
        await user.update({
          password: defaultPassword,
          role: userData.role,
          is_active: true,
        });
      }

      try {
        if (userData.role === 'CANDIDATE') {
          const CandidateProfile = require('../models/candidateProfile.model');
          await CandidateProfile.findOrCreate({
            where: { user_id: user.id },
            defaults: { user_id: user.id },
          });
        } else if (userData.role === 'EMPLOYER') {
          const Company = require('../models/company.model');
          await Company.findOrCreate({
            where: { user_id: user.id },
            defaults: {
              user_id: user.id,
              name: 'Cong Ty Cong Nghe ABC',
            },
          });
        }
      } catch (subErr) {
        console.warn(`[Seeder] Sub-profile sync skipped for ${userData.email}: ${subErr.message}`);
      }
    }

    console.log('[Seeder] 4 role accounts synced successfully (Password: HireBridge@2026)');
  } catch (error) {
    console.error('[Seeder] Failed to seed default accounts:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

seedDefaultAccounts();