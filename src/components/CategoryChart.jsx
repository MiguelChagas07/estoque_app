import { Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'

ChartJS.register(ArcElement, Tooltip, Legend)

function CategoryChart({ products }) {
  const categoryData = products.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = 0
    }
    acc[product.category] += product.quantity
    return acc
  }, {})

  const categories = Object.keys(categoryData)
  const quantities = Object.values(categoryData)

  const data = {
    labels: categories,
    datasets: [
      {
        data: quantities,
        backgroundColor: [
          '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'
        ],
        borderWidth: 0,
      },
    ],
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            const value = context.raw
            const total = quantities.reduce((a, b) => a + b, 0)
            const percentage = ((value / total) * 100).toFixed(1)
            return `${value} unidades (${percentage}%)`
          }
        }
      }
    }
  }

  if (categories.length === 0) {
    return (
      <div className="chart-card">
        <h3>📊 Distribuição por Categoria</h3>
        <div className="empty-chart">
          Nenhum produto cadastrado
        </div>
      </div>
    )
  }

  return (
    <div className="chart-card">
      <h3>📊 Distribuição por Categoria</h3>
      <div style={{ height: 300 }}>
        <Doughnut data={data} options={options} />
      </div>
    </div>
  )
}

export default CategoryChart