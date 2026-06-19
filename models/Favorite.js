module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Favorite', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    target_id: { type: DataTypes.INTEGER, allowNull: false },
    type: { type: DataTypes.STRING(20), defaultValue: 'product' },
    name: { type: DataTypes.STRING(100), defaultValue: '' },
    image: { type: DataTypes.STRING(255), defaultValue: '' },
    price: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 }
  }, { tableName: 'favorites' })
}