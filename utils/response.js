function success(res, data = null, msg = '操作成功') {
  return res.json({ code: 0, msg, data })
}

function fail(res, msg = '操作失败', code = -1) {
  return res.json({ code, msg, data: null })
}

function paginate(res, { rows, count, page, pageSize }) {
  return res.json({
    code: 0,
    msg: '操作成功',
    data: {
      rows: rows,
      list: rows,
      count: count,
      total: count,
      page: Number(page),
      pageSize: Number(pageSize),
      totalPages: Math.ceil(count / pageSize)
    }
  })
}

module.exports = { success, fail, paginate }