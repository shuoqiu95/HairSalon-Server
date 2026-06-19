module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Coupon', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(20), defaultValue: '' },
    value: { type: DataTypes.STRING(50), defaultValue: '' },
    discount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    min_spend: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    expire: { type: DataTypes.STRING(20), defaultValue: '' },
    used: { type: DataTypes.TINYINT, defaultValue: 0 },
    expired: { type: DataTypes.TINYINT, defaultValue: 0 }
  }, { tableName: 'coupons' })
}