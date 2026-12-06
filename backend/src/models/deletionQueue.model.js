const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db.config');

const DeletionQueue = sequelize.define(
  'DeletionQueue',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    user_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },

    target_type: {
      type: DataTypes.ENUM(
        'USER',
        'COMPANY',
        'JOB'
      ),
      allowNull: false,
    },

    target_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      validate: {
        min: 1,
      },
    },

    previous_status: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    status: {
      type: DataTypes.ENUM(
        'PENDING_REVIEW',
        'RESTORED',
        'HARD_DELETED',
        'AUTO_HARD_DELETED'
      ),
      allowNull: false,
      defaultValue: 'PENDING_REVIEW',
    },

    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: () =>
        new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    },

    processed_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'deletion_queues',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',

    indexes: [
      {
        name: 'idx_deletion_queues_user_id',
        fields: ['user_id'],
      },
      {
        name: 'idx_deletion_queues_target',
        fields: ['target_type', 'target_id'],
      },
      {
        name: 'idx_deletion_queues_status_expires',
        fields: ['status', 'expires_at'],
      },
    ],
  }
);

module.exports = DeletionQueue;