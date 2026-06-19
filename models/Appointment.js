module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Appointment', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    store_id: { type: DataTypes.INTEGER, allowNull: false },
    store_name: { type: DataTypes.STRING(50), defaultValue: '' },
    stylist_id: { type: DataTypes.INTEGER, defaultValue: 0 },
    stylist_name: { type: DataTypes.STRING(30), defaultValue: '' },
    service_id: { type: DataTypes.INTEGER, allowNull: false },
    service_name: { type: DataTypes.STRING(50), defaultValue: '' },
    service_price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    date: { type: DataTypes.STRING(20), allowNull: false },
    time: { type: DataTypes.STRING(10), allowNull: false },
    status: { type: DataTypes.STRING(20), defaultValue: 'pending' },
    remark: { type: DataTypes.STRING(200), defaultValue: '' }
  }, { tableName: 'appointments' })
}