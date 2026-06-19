module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Card', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    name: { type: DataTypes.STRING(50), allowNull: false },
    remain: { type: DataTypes.INTEGER, defaultValue: 0 },
    total: { type: DataTypes.INTEGER, defaultValue: 0 },
    expire: { type: DataTypes.STRING(20), defaultValue: '' },
    image: { type: DataTypes.STRING(255), defaultValue: '' }
  }, { tableName: 'cards' })
}