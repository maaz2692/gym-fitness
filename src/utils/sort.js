function parseSort(query, allowedColumns, defaultSort) {
  const sort = (query.sort || defaultSort || '').trim();
  const orderRaw = (query.order || 'asc').toLowerCase();
  const order = orderRaw === 'desc' ? 'DESC' : 'ASC';

  const sortColumn = allowedColumns.includes(sort) ? sort : (defaultSort || allowedColumns[0]);
  return { sortColumn, order };
}

module.exports = { parseSort };
