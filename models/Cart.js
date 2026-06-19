module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Cart', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    product_id: { type: DataTypes.INTEGER, allowNull: false },
    product_name: { type: DataTypes.STRING(100), defaultValue: '' },
    spec: { type: DataTypes.STRING(50), defaultValue: '' },
    price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    image: { type: DataTypes.STRING(255), defaultValue: '' },
    count: { type: DataTypes.INTEGER, defaultValue: 1 },
    selected: { type: DataTypes.TINYINT, defaultValue: 1 },
    type: { type: DataTypes.STRING(20), defaultValue: 'product' }
  }, { tableName: 'carts' })
}