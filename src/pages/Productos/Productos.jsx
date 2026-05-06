import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../../context/ProductsContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import useSEO from '../../utils/useSEO';
import './Productos.css';

const Productos = () => {
  const { productos, categorias, loading, error } = useProducts();
  const seo = useSEO({
    title: 'Catálogo de Equipos Médicos | Tensómetros, Oxímetros, Nebulizadores',
    description: 'Explora nuestro catálogo completo de equipos médicos domiciliarios certificados INVIMA: tensómetros, oxímetros, nebulizadores, glucómetros y más. Envío a todo Colombia.',
    canonical: 'https://www.homelife.com.co/productos',
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';

  const [selectedCategory, setSelectedCategory] = useState('todas');
  const [priceRange, setPriceRange] = useState({ min: '', max: '' });
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const itemsPerPage = 12;

  const sortedCategorias = useMemo(() => {
    const categoryOrder = [
      "glucometria",
      "tensiometros",
      "oximetros",
      "fisioterapia",
      "termometros",
      "basculas",
      "pastilleros",
      "babylife"
    ];

    const normalizeStr = (str) => {
      if (!str) return '';
      return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    };

    return [...categorias].sort((a, b) => {
      const normA = normalizeStr(a.name);
      const normB = normalizeStr(b.name);
      
      let indexA = categoryOrder.findIndex(cat => normA.includes(cat) || cat.includes(normA));
      let indexB = categoryOrder.findIndex(cat => normB.includes(cat) || cat.includes(normB));
      
      if (indexA === -1) indexA = categoryOrder.length;
      if (indexB === -1) indexB = categoryOrder.length;
      
      if (indexA === indexB) {
         return normA.localeCompare(normB);
      }
      
      return indexA - indexB;
    });
  }, [categorias]);

  const filteredProducts = useMemo(() => {
    let filtered = [...productos];

    if (searchQuery) {
      const normalizeStr = (str) => {
        if (!str) return '';
        return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      };
      
      const q = normalizeStr(searchQuery);
      
      filtered = filtered.filter(p => {
        const nameMatch = normalizeStr(p.name).includes(q);
        const shortMatch = normalizeStr(p.shortDescription).includes(q);
        const fullMatch = normalizeStr(p.fullDescription).includes(q);
        const catMatch = normalizeStr(p.category).includes(q);
        
        return nameMatch || shortMatch || fullMatch || catMatch;
      });
    }

    if (selectedCategory !== 'todas') {
      filtered = filtered.filter(p => p.categoryId === Number(selectedCategory));
    }

    if (priceRange.min !== '') {
      filtered = filtered.filter(p => p.price >= Number(priceRange.min));
    }
    if (priceRange.max !== '') {
      filtered = filtered.filter(p => p.price <= Number(priceRange.max));
    }

    switch (sortBy) {
      case 'price-asc':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'name-desc':
        filtered.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    setCurrentPage(1); 
    return filtered;
  }, [selectedCategory, priceRange, sortBy, productos, searchQuery]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const handleCategoryClick = (categoryId) => {
    setSelectedCategory(categoryId);
    setShowMobileFilters(false);
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    setPriceRange(prev => ({ ...prev, [name]: value }));
  };

  const applyPriceFilter = () => {
    setPriceRange({ ...priceRange });
    setShowMobileFilters(false);
  };

  const clearFilters = () => {
    setSelectedCategory('todas');
    setPriceRange({ min: '', max: '' });
    setSortBy('featured');
    setCurrentPage(1);
    setShowMobileFilters(false);
    if (searchQuery) {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('q');
      setSearchParams(newParams);
    }
  };

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="productos-page">
      <div className="productos-container">
        <button 
          className="mobile-filters-toggle"
          onClick={() => setShowMobileFilters(!showMobileFilters)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
          {showMobileFilters ? 'Cerrar Filtros' : 'Filtrar Productos'}
        </button>

        <aside className={`filters-sidebar ${showMobileFilters ? 'show' : ''}`}>
          <button className="mobile-close-filters" onClick={() => setShowMobileFilters(false)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
          <div className="filters-header">
            <h3>Filtros</h3>
            <button className="clear-filters" onClick={clearFilters}>
              Limpiar todo
            </button>
          </div>

          <div className="filter-group">
            <h4>Categorías</h4>
            <ul className="category-list">
              <li
                className={selectedCategory === 'todas' ? 'active' : ''}
                onClick={() => handleCategoryClick('todas')}
              >
                Todas las categorías
                <span className="count">{productos.length}</span>
              </li>
              {sortedCategorias.map(cat => {
                const countInCategory = productos.filter(p => p.categoryId === cat.id).length;
                return (
                  <li
                    key={cat.id}
                    className={selectedCategory === String(cat.id) ? 'active' : ''}
                    onClick={() => handleCategoryClick(String(cat.id))}
                  >
                    {cat.name}
                    <span className="count">{countInCategory}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="filter-group">
            <h4>Rango de precio</h4>
            <div className="price-range">
              <div className="price-inputs">
                <div className="price-field">
                  <span>$</span>
                  <input
                    type="number"
                    name="min"
                    placeholder="Mín"
                    value={priceRange.min}
                    onChange={handlePriceChange}
                  />
                </div>
                <span className="separator">-</span>
                <div className="price-field">
                  <span>$</span>
                  <input
                    type="number"
                    name="max"
                    placeholder="Máx"
                    value={priceRange.max}
                    onChange={handlePriceChange}
                  />
                </div>
              </div>
              <button className="apply-price" onClick={applyPriceFilter}>
                Aplicar
              </button>
            </div>
          </div>
        </aside>

        <main className="products-main">
          {searchQuery && (
            <div className="search-results-header" style={{ marginBottom: '20px', padding: '15px 20px', background: 'rgba(0, 217, 217, 0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(0, 217, 217, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--text-primary)' }}>
                Resultados para: <span style={{ color: 'var(--cyan-400)' }}>"{searchQuery}"</span>
              </h2>
              <button 
                onClick={() => {
                  const newParams = new URLSearchParams(searchParams);
                  newParams.delete('q');
                  setSearchParams(newParams);
                }}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline' }}
              >
                Limpiar búsqueda
              </button>
            </div>
          )}
          <div className="products-toolbar">
            <p className="results-count">
              Mostrando <strong>{currentProducts.length}</strong> de <strong>{filteredProducts.length}</strong> productos
            </p>
            <div className="sort-control">
              <label htmlFor="sort">Ordenar por:</label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Destacados</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="name-asc">Nombre: A-Z</option>
                <option value="name-desc">Nombre: Z-A</option>
                <option value="rating">Mejor valorados</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="products-loading">
              <p>Cargando productos...</p>
            </div>
          ) : error ? (
            <div className="products-error">
              <p>Error: {error}</p>
              <p>Por favor, recarga la página</p>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {currentProducts.length > 0 ? (
                  currentProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))
                ) : (
                  <p className="no-products">No se encontraron productos</p>
                )}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    className="pagination-btn" 
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 18l-6-6 6-6" />
                    </svg>
                  </button>

                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i + 1}
                      className={`pagination-number ${currentPage === i + 1 ? 'active' : ''}`}
                      onClick={() => paginate(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button 
                    className="pagination-btn" 
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 18l6-6-6-6" />
                    </svg>
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Productos;