const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db.config');

const Company = sequelize.define(
  'Company',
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
      unique: 'uq_companies_user_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    industry_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },

    size: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    website: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    address: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    logo_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    tax_code: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    license_note: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    verify_status: {
      type: DataTypes.ENUM(
        'PENDING',
        'VERIFIED_BY_CONSULTANT',
        'APPROVED',
        'REJECTED',
        'HIDDEN_TIER1'
      ),
      allowNull: false,
      defaultValue: 'PENDING',
    },

    reject_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'companies',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',

    indexes: [
      {
        name: 'idx_companies_name',
        fields: ['name'],
      },
      {
        name: 'idx_companies_verified_status',
        fields: ['verify_status'],
      },
    ],
  }
);

module.exports = Company;