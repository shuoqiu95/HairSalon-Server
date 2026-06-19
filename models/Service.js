module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Service', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(50), allowNull: false },
    category: { type: DataTypes.STRING(30), allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    duration: { type: DataTypes.INTEGER, defaultValue: 60 },
    image: { type: DataTypes.STRING(255), defaultValue: '' },
    desc: { type: DataTypes.TEXT, defaultValue: '' },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'services' })
}