const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db.config');

const Dispute = sequelize.define(
  'Dispute',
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
      onDelete: 'RESTRICT',
    },

    subject: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    status: {
      type: DataTypes.ENUM(
        'OPEN',
        'IN_PROGRESS',
        'ESCALATED',
        'RESOLVED'
      ),
      allowNull: false,
      defaultValue: 'OPEN',
    },

    resolution: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    resolved_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'disputes',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',

    indexes: [
      {
        name: 'idx_disputes_user_id',
        fields: ['user_id'],
      },
      {
        name: 'idx_disputes_status',
        fields: ['status'],
      },
    ],
  }
);

module.exports = Dispute;