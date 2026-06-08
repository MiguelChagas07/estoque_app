function ProductTable({ products, onEdit, onDelete }) {
  if (products.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📭</div>
        <h3>Nenhum produto encontrado</h3>
        <p>Cadastre seu primeiro produto usando o formulário ao lado</p>
      </div>
    )
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const isLowStock = (product) => {
    return product.quantity <= product.min_quantity
  }

  return (
    <div className="product-table-container">
      <table className="product-table">
        <thead>
          <tr>
            <th>Produto</th>
            <th>Categoria</th>
            <th>Quantidade</th>
            <th>Preço</th>
            <th>Valor Total</th>
            <th>Mínimo</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id} className={isLowStock(product) ? 'low-stock' : ''}>
              <td>{product.name}</td>
              <td>{product.category}</td>
              <td style={{ color: isLowStock(product) ? 'red' : 'inherit', fontWeight: isLowStock(product) ? 'bold' : 'normal' }}>
                {product.quantity}
              </td>
              <td>{formatCurrency(product.price)}</td>
              <td>{formatCurrency(product.price * product.quantity)}</td>
              <td>{product.min_quantity}</td>
              <td>
                <button onClick={() => onEdit(product)} style={{ marginRight: '5px' }}>✏️</button>
                <button onClick={() => onDelete(product.id)}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProductTable