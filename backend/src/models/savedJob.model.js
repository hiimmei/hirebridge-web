const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db.config');

const SavedJob = sequelize.define(
  'SavedJob',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },

    job_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'jobs',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
  },
  {
    tableName: 'saved_jobs',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',

    indexes: [
      {
        name: 'uq_saved_jobs_user_id_job_id',
        unique: true,
        fields: ['user_id', 'job_id'],
      },
      {
        name: 'idx_saved_jobs_job_id',
        fields: ['job_id'],
      },
    ],
  }
);

module.exports = SavedJob;