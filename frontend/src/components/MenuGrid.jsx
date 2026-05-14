function groupByCategory(items) {
  return items.reduce((groups, item) => {
    const category = item.category || 'Otros';
    groups[category] = groups[category] || [];
    groups[category].push(item);
    return groups;
  }, {});
}

export default function MenuGrid({ menu, disabled, onAdd }) {
  const grouped = groupByCategory(menu);

  return (
    <section className="card menu-card">
      <div className="section-title">
        <h2>3. Menú del restaurante</h2>
        <span>{menu.length} productos</span>
      </div>

      {disabled && (
        <div className="empty-state">Crea o selecciona una cuenta antes de agregar productos.</div>
      )}

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="category-block">
          <h3>{category}</h3>
          <div className="menu-grid">
            {items.map(item => (
              <article className="menu-item" key={item.id}>
                <img src={item.imageUrl} alt={item.name} />
                <div className="menu-body">
                  <div>
                    <h4>{item.name}</h4>
                    <p>{item.description}</p>
                  </div>
                  <div className="menu-actions">
                    <strong>Bs {Number(item.price).toFixed(2)}</strong>
                    <button disabled={disabled} onClick={() => onAdd(item)}>
                      Agregar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
