function KPICards({ products }) {
  const totalProducts = products.length
  
  const totalStockValue = products.reduce((sum, product) => {
    return sum + (product.price * product.quantity)
  }, 0)

  const lowStockProducts = products.filter(product => 
    product.quantity <= product.min_quantity
  ).length

  return (
    <div className="kpi-cards">
      <div className="kpi-card">
        <div className="kpi-icon">📦</div>
        <div className="kpi-value">{totalProducts}</div>
        <div className="kpi-label">Total de Produtos</div>
      </div>
      
      <div className="kpi-card">
        <div className="kpi-icon">💰</div>
        <div className="kpi-value">
          {new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
          }).format(totalStockValue)}
        </div>
        <div className="kpi-label">Valor Total do Estoque</div>
      </div>
      
      <div className="kpi-card warning">
        <div className="kpi-icon">⚠️</div>
        <div className="kpi-value">{lowStockProducts}</div>
        <div className="kpi-label">Produtos com Estoque Baixo</div>
      </div>
    </div>
  )
}

export default KPICards