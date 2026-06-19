module.exports = (sequelize, DataTypes) => {
  return sequelize.define('Gallery', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(50), allowNull: false },
    image: { type: DataTypes.STRING(255), defaultValue: '' },
    stylist_id: { type: DataTypes.INTEGER, defaultValue: 0 },
    stylist_name: { type: DataTypes.STRING(30), defaultValue: '' },
    desc: { type: DataTypes.TEXT, defaultValue: '' },
    steps: { type: DataTypes.JSON, defaultValue: [] },
    likes: { type: DataTypes.INTEGER, defaultValue: 0 },
    sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
    status: { type: DataTypes.TINYINT, defaultValue: 1 }
  }, { tableName: 'galleries' })
}