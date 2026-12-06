const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db.config');

const Job = sequelize.define(
  'Job',
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    company_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      references: {
        model: 'companies',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },

    title: {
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

    requirements: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    location: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    level: {
      type: DataTypes.ENUM(
        'INTERN',
        'FRESHER',
        'JUNIOR'
      ),
      allowNull: false,
    },

    work_type: {
      type: DataTypes.ENUM(
        'ONSITE',
        'REMOTE',
        'HYBRID'
      ),
      allowNull: false,
    },

    industry_id: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },

    salary_min: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      validate: {
        isInt: true,
        min: 0,
      },
    },

    salary_max: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      validate: {
        isInt: true,
        min: 0,
      },
    },

    skills: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM(
        'PENDING',
        'APPROVED',
        'REJECTED',
        'CLOSED',
        'HIDDEN_TIER1'
      ),
      allowNull: false,
      defaultValue: 'PENDING',
    },

    reject_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    deadline: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
  },
  {
    tableName: 'jobs',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',

    validate: {
      validSalaryRange() {
        if (
          Number(this.salary_min) >
          Number(this.salary_max)
        ) {
          throw new Error(
            'salary_min must be less than or equal to salary_max'
          );
        }
      },
    },

    indexes: [
      {
        name: 'idx_jobs_company_id',
        fields: ['company_id'],
      },
      {
        name: 'idx_jobs_status_created_at',
        fields: ['status', 'created_at'],
      },
      {
        name: 'idx_jobs_title',
        fields: ['title'],
      },
      {
        name: 'idx_jobs_location',
        fields: ['location'],
      },
      {
        name: 'idx_jobs_level',
        fields: ['level'],
      },
      {
        name: 'idx_jobs_salary',
        fields: ['salary_min', 'salary_max'],
      },
      {
        name: 'idx_jobs_industry_id',
        fields: ['industry_id'],
      },
    ],
  }
);

module.exports = Job;