export function removeRecord(data, collection, id) {
  const index = data[collection].findIndex((record) => record.id === id);
  if (index < 0) return null;
  return {
    data: { ...data, [collection]: data[collection].filter((record) => record.id !== id) },
    undo: { collection, index, record: data[collection][index] },
  };
}

export function restoreRecord(data, { collection, index, record }) {
  const records = data[collection];
  return { ...data, [collection]: [...records.slice(0, index), record, ...records.slice(index)] };
}
