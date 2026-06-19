module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Product', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    desc: { type: DataTypes.STRING(200), defaultValue: '' },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    origin_price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    images: { type: DataTypes.JSON, defaultValue: [] },
    specs: { type: DataTypes.JSON, defaultValue: [] },
    detail: { type: DataTypes.TEXT, defaultValue: '' },
    badge: { type: DataTypes.STRING(20), defaultValue: '' },
    category: { type: DataTypes.INTEGER, defaultValue: 0 },
    type: { type: DataTypes.STRING(20), defaultValue: 'product' },
    sales: { type: DataTypes.INTEGER, defaultValue: 0 },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'products' })
}