const { sequelize } = require('../config/db.config');
const User = require('./user.model');
const CandidateProfile = require('./candidateProfile.model');
const Company = require('./company.model');
const Job = require('./job.model');
const SavedJob = require('./savedJob.model');
const Dispute = require('./dispute.model');
const DeletionQueue = require('./deletionQueue.model');

// 1. users <-> candidate_profiles (1 - 1)
User.hasOne(CandidateProfile, { foreignKey: 'user_id', as: 'candidateProfile' });
CandidateProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// 2. users <-> companies (1 - 1 in Phase 1)
User.hasOne(Company, { foreignKey: 'user_id', as: 'company' });
Company.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });

// 3. companies <-> jobs (1 - N)
Company.hasMany(Job, { foreignKey: 'company_id', as: 'jobs' });
Job.belongsTo(Company, { foreignKey: 'company_id', as: 'company' });

// 4. users <-> jobs via junction table saved_jobs (N - N)
User.belongsToMany(Job, {
  through: SavedJob,
  foreignKey: 'user_id',
  otherKey: 'job_id',
  as: 'savedJobs',
});
Job.belongsToMany(User, {
  through: SavedJob,
  foreignKey: 'job_id',
  otherKey: 'user_id',
  as: 'savedByUsers',
});
SavedJob.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
SavedJob.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });

// 5. users <-> disputes (1 - N)
User.hasMany(Dispute, { foreignKey: 'user_id', as: 'disputes' });
Dispute.belongsTo(User, { foreignKey: 'user_id', as: 'reporter' });

// 6. users <-> deletion_queues (1 - N)
User.hasMany(DeletionQueue, { foreignKey: 'user_id', as: 'deletionRecords' });
DeletionQueue.belongsTo(User, { foreignKey: 'user_id', as: 'actor' });

module.exports = {
  sequelize,
  User,
  CandidateProfile,
  Company,
  Job,
  SavedJob,
  Dispute,
  DeletionQueue,
};