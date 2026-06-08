import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

// Configuração do Supabase
const supabaseUrl = 'https://jpknngyzdyxiclovudbf.supabase.co'
const supabaseKey = 'sb_publishable_MspR9aeFkpqFBUmZAjlfZg_mO-Ni9Y0'
const supabase = createClient(supabaseUrl, supabaseKey)

function App() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [categories, setCategories] = useState([])
  
  // Form state
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [quantity, setQuantity] = useState('')
  const [price, setPrice] = useState('')
  const [minQuantity, setMinQuantity] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Carregar produtos ao iniciar
  useEffect(() => {
    loadProducts()
  }, [])

  async function loadProducts() {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setProducts(data || [])
      
      // Extrair categorias únicas
      const uniqueCategories = [...new Set(data?.map(p => p.category).filter(Boolean))]
      setCategories(uniqueCategories)
    } catch (err) {
      setError('Erro ao carregar: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  async function saveProduct(e) {
    e.preventDefault()
    
    if (!name || !category || !quantity || !price || !minQuantity) {
      setError('Preencha todos os campos')
      return
    }

    if (Number(quantity) < 0 || Number(price) < 0 || Number(minQuantity) < 0) {
      setError('Valores não podem ser negativos')
      return
    }

    const product = {
      name: name,
      category: category,
      quantity: Number(quantity),
      price: Number(price),
      min_quantity: Number(minQuantity)
    }

    try {
      setLoading(true)
      
      if (editingId) {
        // Atualizar produto
        const { error } = await supabase
          .from('products')
          .update(product)
          .eq('id', editingId)
        
        if (error) throw error
        setEditingId(null)
      } else {
        // Inserir novo produto
        const { error } = await supabase
          .from('products')
          .insert([product])
        
        if (error) throw error
      }
      
      // Limpar formulário
      resetForm()
      
      // Recarregar lista
      await loadProducts()
      
    } catch (err) {
      setError('Erro ao salvar: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  async function deleteProduct(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return
    
    try {
      setLoading(true)
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)
      
      if (error) throw error
      await loadProducts()
    } catch (err) {
      setError('Erro ao excluir: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  function editProduct(product) {
    setEditingId(product.id)
    setName(product.name)
    setCategory(product.category)
    setQuantity(product.quantity)
    setPrice(product.price)
    setMinQuantity(product.min_quantity)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setName('')
    setCategory('')
    setQuantity('')
    setPrice('')
    setMinQuantity('')
    setError('')
  }

  // Filtrar produtos
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || product.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  // Cálculos do Dashboard
  const totalProducts = products.length
  const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0)
  const lowStockCount = products.filter(p => p.quantity <= p.min_quantity).length
  const averagePrice = products.length > 0 
    ? products.reduce((sum, p) => sum + p.price, 0) / products.length 
    : 0
  const totalItems = products.reduce((sum, p) => sum + p.quantity, 0)
  const healthyStockCount = products.filter(p => p.quantity > p.min_quantity).length

  if (loading && products.length === 0) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Carregando dados...</p>
      </div>
    )
  }

  return (
    <div className="app-container">
      <div className="header">
        <h1>Controle de Estoque</h1>
        <p>Sistema de gerenciamento de produtos</p>
      </div>

      <div className="container">
        {error && (
          <div className="error-message">
            <span>{error}</span>
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {/* Dashboard com KPIs */}
        <div className="dashboard">
          <div className="card">
            <div className="card-header">
              <h3>Total de Produtos</h3>
              <div className="indicator"></div>
            </div>
            <div className="number">{totalProducts}</div>
            <div className="trend">Produtos cadastrados</div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Valor do Estoque</h3>
              <div className="indicator"></div>
            </div>
            <div className="number">
              R$ {totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <div className="trend">Total em estoque</div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Estoque Crítico</h3>
              <div className="indicator warning"></div>
            </div>
            <div className="number">{lowStockCount}</div>
            <div className="trend">
              {lowStockCount > 0 ? 'Necessita reposição' : 'Níveis adequados'}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Ticket Médio</h3>
              <div className="indicator"></div>
            </div>
            <div className="number">
              R$ {averagePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </div>
            <div className="trend">Preço médio por produto</div>
          </div>
        </div>

        {/* Estatísticas adicionais */}
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-label">Unidades em Estoque</div>
            <div className="stat-value">{totalItems}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Categorias</div>
            <div className="stat-value">{categories.length}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Produtos Saudáveis</div>
            <div className="stat-value">{healthyStockCount}</div>
          </div>
          <div className="stat-item">
            <div className="stat-label">Rotatividade</div>
            <div className="stat-value">
              {totalItems > 0 ? ((totalItems / totalProducts) || 0).toFixed(1) : 0} un/prod
            </div>
          </div>
        </div>

        {/* Formulário */}
        <div className="form-container">
          <h2>{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
          <form onSubmit={saveProduct}>
            <div className="form-grid">
              <div className="input-group">
                <label>Nome do Produto</label>
                <input
                  type="text"
                  placeholder="Ex: Notebook Dell"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label>Categoria</label>
                <input
                  type="text"
                  placeholder="Ex: Eletrônicos"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  list="categories"
                />
                <datalist id="categories">
                  {categories.map(cat => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div className="input-group">
                <label>Quantidade</label>
                <input
                  type="number"
                  placeholder="0"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  min="0"
                />
              </div>

              <div className="input-group">
                <label>Preço Unitário (R$)</label>
                <input
                  type="number"
                  placeholder="0,00"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  min="0"
                />
              </div>

              <div className="input-group">
                <label>Estoque Mínimo</label>
                <input
                  type="number"
                  placeholder="5"
                  value={minQuantity}
                  onChange={(e) => setMinQuantity(e.target.value)}
                  required
                  min="0"
                />
              </div>
            </div>

            <div className="button-group">
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Processando...' : (editingId ? 'Atualizar Produto' : 'Cadastrar Produto')}
              </button>
              {editingId && (
                <button type="button" className="btn-secondary" onClick={resetForm}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Filtros e Busca */}
        <div className="products-section">
          <div className="products-header">
            <h2>Lista de Produtos</h2>
            <div className="filters">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Buscar produto..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="category-filter">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">Todas categorias</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              {(searchTerm || selectedCategory) && (
                <button 
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedCategory('')
                  }}
                  className="btn-clear"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          {/* Tabela de Produtos */}
          <div className="table-wrapper">
            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <h3>Nenhum produto encontrado</h3>
                <p>{products.length === 0 ? 'Cadastre seu primeiro produto usando o formulário' : 'Nenhum produto corresponde aos filtros aplicados'}</p>
              </div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Categoria</th>
                    <th>Quantidade</th>
                    <th>Preço Unitário</th>
                    <th>Valor Total</th>
                    <th>Mínimo</th>
                    <th>Status</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map(product => {
                    const isLowStock = product.quantity <= product.min_quantity
                    const stockPercentage = (product.quantity / product.min_quantity) * 100
                    const getStockStatus = () => {
                      if (isLowStock) return 'Crítico'
                      if (product.quantity <= product.min_quantity * 2) return 'Atenção'
                      return 'Normal'
                    }
                    
                    return (
                      <tr key={product.id} className={isLowStock ? 'low-stock' : ''}>
                        <td>
                          <strong>{product.name}</strong>
                        </td>
                        <td>
                          <span className="category-badge">{product.category}</span>
                        </td>
                        <td className={isLowStock ? 'stock-warning' : 'stock-normal'}>
                          {product.quantity}
                        </td>
                        <td>R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                        <td>R$ {(product.price * product.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>
                        <td>{product.min_quantity}</td>
                        <td>
                          <div className="status-indicator">
                            <span className={`status-badge status-${getStockStatus().toLowerCase()}`}>
                              {getStockStatus()}
                            </span>
                            <div className="progress-bar">
                              <div 
                                className={`progress-fill ${isLowStock ? 'danger' : stockPercentage <= 200 ? 'warning' : ''}`}
                                style={{ width: `${Math.min(100, stockPercentage)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="action-buttons">
                          <button
                            className="btn-icon btn-edit"
                            onClick={() => editProduct(product)}
                            data-tooltip="Editar produto"
                          >
                            ✎
                          </button>
                          <button
                            className="btn-icon btn-delete"
                            onClick={() => deleteProduct(product.id)}
                            data-tooltip="Excluir produto"
                          >
                            ⌫
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Resumo da listagem */}
          {filteredProducts.length > 0 && (
            <div className="list-summary">
              Mostrando {filteredProducts.length} de {products.length} produtos
              {selectedCategory && ` na categoria "${selectedCategory}"`}
              {searchTerm && ` com "${searchTerm}"`}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App