import { useState, useEffect } from 'react'

function ProductForm({ onSubmit, editingProduct, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: '',
    price: '',
    min_quantity: ''
  })

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        category: editingProduct.category,
        quantity: editingProduct.quantity,
        price: editingProduct.price,
        min_quantity: editingProduct.min_quantity
      })
    }
  }, [editingProduct])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const productData = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      quantity: Number(formData.quantity),
      price: Number(formData.price),
      min_quantity: Number(formData.min_quantity)
    }
    
    const success = await onSubmit(productData)
    
    if (success && !editingProduct) {
      setFormData({
        name: '',
        category: '',
        quantity: '',
        price: '',
        min_quantity: ''
      })
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="product-form">
      <h3>{editingProduct ? '✏️ Editar Produto' : '➕ Novo Produto'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nome do Produto *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Categoria *</label>
          <input
            type="text"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Quantidade em Estoque</label>
          <input
            type="number"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            required
            min="0"
          />
        </div>

        <div className="form-group">
          <label>Preço Unitário (R$)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label>Quantidade Mínima Desejada</label>
          <input
            type="number"
            name="min_quantity"
            value={formData.min_quantity}
            onChange={handleChange}
            required
            min="0"
          />
        </div>

        <div className="form-buttons">
          <button type="submit" className="btn-primary">
            {editingProduct ? 'Atualizar' : 'Cadastrar'}
          </button>
          {editingProduct && (
            <button type="button" className="btn-secondary" onClick={onCancel}>
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default ProductForm