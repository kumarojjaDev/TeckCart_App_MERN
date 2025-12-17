import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const Product = sequelize.define(
  'Product',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },

    // same as id (for external mapping if needed)
    originalid: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    category: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    brand: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    model: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    // dynamic attributes (compatible_model, material, etc.)
    attributes: {
      type: DataTypes.JSONB,
      allowNull: true,
    },

    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      allowNull: true,
    },

    image_url: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    // 💰 pricing
    price: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    discount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
        max: 90,
      },
    },

    // ⭐ ratings
    rating_rate: {
      type: DataTypes.DECIMAL(2, 1), // e.g. 4.5
      defaultValue: 0,
      validate: {
        min: 0,
        max: 5,
      },
    },

    rating_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: {
        min: 0,
      },
    },
  },
  {
    tableName: 'products',
    timestamps: false,
  }
);

export default Product;
