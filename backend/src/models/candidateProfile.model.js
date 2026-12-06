const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db.config');

const CandidateProfile = sequelize.define(
  'CandidateProfile',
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
      unique: 'uq_candidate_profiles_user_id',
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },

    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },

    address: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    skills: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    preferences: {
  type: DataTypes.JSON,
  allowNull: true,
},

    education: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    experience: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    projects: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    cv_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    avatar_url: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    is_public: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'candidate_profiles',
    timestamps: true,
    underscored: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci',
  }
);

module.exports = CandidateProfile;