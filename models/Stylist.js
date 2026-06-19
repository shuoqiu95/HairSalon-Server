module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Stylist', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(30), allowNull: false },
    title: { type: DataTypes.STRING(30), defaultValue: '' },
    years: { type: DataTypes.INTEGER, defaultValue: 0 },
    rating: { type: DataTypes.DECIMAL(2, 1), defaultValue: 5.0 },
    avatar: { type: DataTypes.STRING(255), defaultValue: '' },
    specialty: { type: DataTypes.STRING(50), defaultValue: '' },
    bio: { type: DataTypes.TEXT, defaultValue: '' },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'stylists' })
}