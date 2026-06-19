module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Store', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    address: { type: DataTypes.STRING(200), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    hours: { type: DataTypes.STRING(50), defaultValue: '10:00-21:00' },
    lat: { type: DataTypes.DECIMAL(10, 6), allowNull: true },
    lng: { type: DataTypes.DECIMAL(10, 6), allowNull: true },
    images: { type: DataTypes.JSON, defaultValue: [] },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'stores' })
}