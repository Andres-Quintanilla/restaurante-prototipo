export default function TableSelector({ tables, selectedTableId, onSelect }) {
  return (
    <section className="card">
      <div className="section-title">
        <h2>1. Selecciona la mesa</h2>
        <span>{tables.length} mesas</span>
      </div>

      <div className="table-grid">
        {tables.map(table => (
          <button
            key={table.id}
            className={`table-btn ${selectedTableId === table.id ? 'active' : ''} ${table.status === 'OCCUPIED' ? 'occupied' : ''}`}
            onClick={() => onSelect(table)}
          >
            <strong>{table.name}</strong>
            <small>{table.status === 'OCCUPIED' ? 'Ocupada' : 'Libre'}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
