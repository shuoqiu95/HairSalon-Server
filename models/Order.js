module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Order', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    order_no: { type: DataTypes.STRING(30), unique: true, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    items: { type: DataTypes.JSON, defaultValue: [] },
    total: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    actual: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    coupon_id: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.STRING(20), defaultValue: 'pending' },
    address: { type: DataTypes.STRING(200), defaultValue: '' },
    remark: { type: DataTypes.STRING(200), defaultValue: '' }
  }, { tableName: 'orders' })
}