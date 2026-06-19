module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Banner', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    image: { type: DataTypes.STRING(255), defaultValue: '' },
    title: { type: DataTypes.STRING(50), defaultValue: '' },
    subtitle: { type: DataTypes.STRING(50), defaultValue: '' },
    link: { type: DataTypes.STRING(255), defaultValue: '' },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'banners' })
}