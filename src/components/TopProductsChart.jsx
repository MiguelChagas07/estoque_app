import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

function TopProductsChart({ products }) {
  const productsWithValue = products.map(product => ({
    name: product.name,
    value: product.price * product.quantity,
    quantity: product.quantity
  }))

  const topProducts = [...productsWithValue]
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)

  if (topProducts.length === 0) {
    return (
      <div className="chart-card">
        <h3>🏆 Produtos com Maior Valor em Estoque</h3>
        <div className="empty-chart">
          Nenhum produto cadastrado
        </div>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h3>🏆 Produtos com Maior Valor em Estoque</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={topProducts}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
          <YAxis />
          <Tooltip 
            formatter={(value) => new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL'
            }).format(value)}
          />
          <Bar dataKey="value" fill="#8884d8" name="Valor Total" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default TopProductsChart