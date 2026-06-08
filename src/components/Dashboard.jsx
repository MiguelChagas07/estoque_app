import KPICards from './KPICards'

function Dashboard({ products }) {
  return (
    <div className="dashboard">
      <h2>📊 Dashboard</h2>
      <KPICards products={products} />
    </div>
  )
}

export default Dashboard