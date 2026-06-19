module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Record', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(20), defaultValue: '' },
    name: { type: DataTypes.STRING(50), defaultValue: '' },
    amount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    date: { type: DataTypes.STRING(20), defaultValue: '' },
    store: { type: DataTypes.STRING(50), defaultValue: '' }
  }, { tableName: 'records' })
}