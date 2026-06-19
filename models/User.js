module.exports = (sequelize, DataTypes) => {
  return sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    openid: { type: DataTypes.STRING(64), unique: true, allowNull: false },
    unionid: { type: DataTypes.STRING(64), allowNull: true },
    nick_name: { type: DataTypes.STRING(50), defaultValue: '奈丝会员' },
    avatar: { type: DataTypes.STRING(255), defaultValue: '/images/avatar-default.png' },
    phone: { type: DataTypes.STRING(20), defaultValue: '' },
    gender: { type: DataTypes.STRING(10), defaultValue: '女' },
    level: { type: DataTypes.STRING(20), defaultValue: '普通会员' },
    balance: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
    points: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, { tableName: 'users' })
}