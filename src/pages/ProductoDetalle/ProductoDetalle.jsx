import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { useProducts } from '../../context/ProductsContext';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard/ProductCard';
import useSEO from '../../utils/useSEO';
import './ProductoDetalle.css';

const ProductoDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart, isCartLoading } = useCart();
  const { obtenerProductoPorId, obtenerProductosPorIds, productos } = useProducts();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [selectionError, setSelectionError] = useState(false);

  useEffect(() => {
    const cargarProducto = async () => {
      try {
        setLoading(true);
        setError(null);

        let productoDetalle = await obtenerProductoPorId(parseInt(id));
        
        if (!productoDetalle && productos.length > 0) {
          const productoLocal = productos.find(p => p.slug === id || p.id === id);
          if (productoLocal) {
            productoDetalle = await obtenerProductoPorId(parseInt(productoLocal.id));
          }
        }

        if (!productoDetalle) {
          setError('Producto no encontrado');
          setTimeout(() => navigate('/productos'), 2000);
          return;
        }

        setProduct(productoDetalle);
        setCurrentImageIndex(0);
        setQuantity(1);
        setActiveTab('specs');
        setSelectedAttributes({});
        setSelectionError(false);

        if (productoDetalle.relatedIds && productoDetalle.relatedIds.length > 0) {
          const relacionados = await obtenerProductosPorIds(productoDetalle.relatedIds.slice(0, 4));
          setRelatedProducts(relacionados);
        }
      } catch (err) {
        setError(`Error: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    cargarProducto();
  }, [id, navigate, obtenerProductoPorId, obtenerProductosPorIds, productos]);

  useEffect(() => {
    const scrollTarget = location.state?.scrollTo;
    if (!loading && product && scrollTarget) {
      // Aumentamos el timeout para asegurar que React haya pintado el DOM completo
      const timer = setTimeout(() => {
        const element = document.getElementById(scrollTarget);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          element.classList.add('highlight-flash');
          setTimeout(() => element.classList.remove('highlight-flash'), 2000);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [loading, product, location.state]);

  if (loading) {
    return (
      <div className="product-detail-loading">
        <h2>Cargando producto...</h2>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-loading">
        <h2>{error || 'Producto no encontrado'}</h2>
        <p>Redirigiendo...</p>
      </div>
    );
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const increaseQuantity = () => {
    if (quantity < product.stock) {
      setQuantity(prev => prev + 1);
      setAddedToCart(false);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
      setAddedToCart(false);
    }
  };


  const handleAddToCart = async () => {
    // Verificar si se han seleccionado todos los atributos requeridos
    const requiredAttrs = product.selectableAttributes || [];
    const allSelected = requiredAttrs.every(attr => selectedAttributes[attr.name]);

    if (!allSelected) {
      setSelectionError(true);
      // Hacer scroll suave hacia los selectores
      const selectorElement = document.querySelector('.variation-selectors');
      if (selectorElement) {
        selectorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (product.inStock) {
      setSelectionError(false);

      if (addedToCart && window.innerWidth <= 768) {
        navigate('/carrito');
        return;
      }

      // Clonar el producto para añadir los atributos seleccionados al item del carrito
      const productWithSelection = {
        ...product,
        selectedAttributes: selectedAttributes
      };
      
      const success = await addToCart(product.id, quantity, productWithSelection);
      if (success) {
        setAddedToCart(true);
        if (window.innerWidth > 768) {
          setTimeout(() => setAddedToCart(false), 2000);
        }
      }
    }
  };

  const handleAttributeSelect = (attrName, optionName) => {
    setSelectedAttributes(prev => ({
      ...prev,
      [attrName]: optionName
    }));
    setSelectionError(false);
    setAddedToCart(false);
  };

  const savings = product.originalPrice ? product.originalPrice - product.price : 0;
  const productSeo = useSEO({
    title: product.name,
    description: product.shortDescription || `Compra ${product.name} certificado INVIMA en Colombia. Garantía oficial. Envío a todo el país.`,
    canonical: `https://www.homelife.com.co/producto/${product.id}`,
    image: product.images && product.images.length > 0 ? product.images[0] : undefined,
  });

  return (
    <div className="producto-detalle-page">
      {productSeo}
      <button 
        className="mobile-back-btn" 
        onClick={() => navigate('/productos')}
        aria-label="Volver a todos los productos"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
        <span>Volver</span>
      </button>

      <div className="breadcrumb">
        <div className="container">
          <Link to="/">Inicio</Link>
          <span className="separator">›</span>
          <Link to="/productos">Productos</Link>
          <span className="separator">›</span>
          <span className="current">{product.name}</span>
        </div>
      </div>

      <section className="product-detail-section">
        <div className="product-detail-layout">
          {/* Gallery */}
          <div className="product-gallery">
            <div className="main-image-container">
              <img
                src={product.images && product.images.length > 0 ? product.images[currentImageIndex] : ''}
                alt={product.name}
                className="main-image"
              />
            </div>
            {product.images && product.images.length > 1 && (
              <div className="thumbnails">
                {product.images.map((img, index) => (
                  <div
                    key={index}
                    className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                    onClick={() => setCurrentImageIndex(index)}
                  >
                    <img src={img} alt={`${product.name} view ${index + 1}`} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-detail-info">
            <div className="product-category-badge">{product.category}</div>
            <h1 className="product-detail-title">{product.name}</h1>

            {!product.inStock && (
              <div className="out-of-stock-alert" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'rgba(211, 47, 47, 0.1)',
                borderLeft: '4px solid #d32f2f',
                padding: '12px 16px',
                color: '#ff5252',
                borderRadius: '0 var(--radius-md) var(--radius-md) 0',
                marginBottom: '20px',
                fontWeight: '600'
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                <span>Este producto se encuentra temporalmente agotado.</span>
              </div>
            )}

            {product.reviewCount > 0 && (
              <div className="product-detail-rating">
                <div className="rating-stars">
                  <div className="stars">
                    {'★'.repeat(Math.round(product.rating))}
                    {'☆'.repeat(5 - Math.round(product.rating))}
                  </div>
                  <span className="rating-value">{Number(product.rating).toFixed(1)}</span>
                </div>
                <span className="rating-count">({product.reviewCount} reseñas)</span>
              </div>
            )}

            <div className="product-detail-pricing">
              <div className="price-row">
                <div className="detail-current-price">{formatPrice(product.price)}</div>
                {product.originalPrice > product.price && (
                  <>
                    <div className="detail-original-price">{formatPrice(product.originalPrice)}</div>
                    <div className="detail-discount-badge">-{product.discount}%</div>
                  </>
                )}
              </div>
              {savings > 0 && (
                <div className="detail-savings">
                  Ahorras {formatPrice(savings)}
                </div>
              )}
            </div>
            
            {/* Variation Selectors */}
            {product.selectableAttributes && product.selectableAttributes.length > 0 && (
              <div className={`variation-selectors ${selectionError ? 'has-error' : ''}`}>
                {product.selectableAttributes.map(attr => (
                  <div key={attr.name} className="attribute-group">
                    <label className="attribute-label">
                      {attr.name}: <span className="selected-value">{selectedAttributes[attr.name] || 'Selecciona'}</span>
                    </label>
                    <div className="attribute-options">
                      {attr.options.map(option => (
                        <button
                          key={option.id}
                          className={`attribute-chip ${selectedAttributes[attr.name] === option.name ? 'active' : ''}`}
                          onClick={() => handleAttributeSelect(attr.name, option.name)}
                        >
                          {option.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                {selectionError && (
                  <div className="selection-error-msg">Por favor selecciona todas las opciones antes de continuar</div>
                )}
              </div>
            )}


            <div className="add-to-cart-section">
              <div className="quantity-selector">
                <button className="quantity-btn" onClick={decreaseQuantity} disabled={quantity <= 1}>−</button>
                <div className="quantity-value">{quantity}</div>
                <button className="quantity-btn" onClick={increaseQuantity} disabled={quantity >= product.stock}>+</button>
              </div>
              <button
                className={`add-to-cart-btn-large ${addedToCart ? 'added' : ''}`}
                onClick={handleAddToCart}
                disabled={!product.inStock || isCartLoading}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="9" cy="21" r="1"></circle>
                  <circle cx="20" cy="21" r="1"></circle>
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                {isCartLoading ? 'Agregando...' : addedToCart ? (window.innerWidth <= 768 ? 'Ver carrito' : '¡Agregado! ✓') : product.inStock ? 'Agregar al Carrito' : 'Agotado'}
              </button>
            </div>

            <div className="cod-notice" role="note" aria-label="Aviso de pago contraentrega">
              Pago contraentrega solo aplica en Bogotá
            </div>

            <a 
              href={`https://wa.me/573052028019?text=${encodeURIComponent(`Hola, quisiera más información sobre el producto: ${product.name}`)}`}
              target="_blank" 
              rel="noopener noreferrer"
              className="whatsapp-btn-detail"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.94 3.659 1.437 5.63 1.438h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Preguntar por WhatsApp
            </a>

            <div 
              className="product-description"
              dangerouslySetInnerHTML={{ __html: product.fullDescription }}
            />

            {product.techSheetPdf && (
              <div className="product-techsheet" id="ficha-tecnica">
                <h3 className="features-title" style={{ marginTop: '20px' }}>Ficha técnica</h3>
                <a className="techsheet-btn" href={product.techSheetPdf} target="_blank" rel="noopener noreferrer">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                  Descargar ficha técnica (PDF)
                </a>
                <p className="techsheet-note">Documento informativo del producto.</p>
              </div>
            )}



            <div className="product-features">
              <h3 className="features-title">Características Principales</h3>
              <ul className="features-list">
                {product.features && product.features.map((feature, idx) => (
                  <li key={idx}>{feature}</li>
                ))}
              </ul>
            </div>

            <div className="product-tabs">
              <div className="tabs-nav">
                <button
                  className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                  onClick={() => setActiveTab('specs')}
                >
                  Especificaciones
                </button>
                <button
                  className={`tab-btn ${activeTab === 'shipping' ? 'active' : ''}`}
                  onClick={() => setActiveTab('shipping')}
                >
                  Envío y Entrega
                </button>
                <button
                  className={`tab-btn ${activeTab === 'warranty' ? 'active' : ''}`}
                  onClick={() => setActiveTab('warranty')}
                >
                  Garantía
                </button>
              </div>

              {activeTab === 'specs' && (
                <div className="tab-content active">
                  <table className="specifications-table">
                    <tbody>
                      {product.specifications && Object.entries(product.specifications).map(([key, value]) => (
                        <tr key={key}>
                          <td>{key}</td>
                          <td>{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="tab-content active">
                  <h3 style={{ marginBottom: '20px' }}>Información de Envío</h3>
                  <ul className="features-list">
                    <li>Envío estándar: $15.000</li>

                    <li>Tiempo de entrega: 24-48 horas en Bogotá</li>
                    <li>Envíos a todo Colombia: 3-5 días hábiles</li>
                    <li>Rastreo en tiempo real incluido</li>
                  </ul>
                </div>
              )}

              {activeTab === 'warranty' && (
                <div className="tab-content active">
                  <h3 style={{ marginBottom: '20px' }}>Garantía Extendida</h3>
                  <ul className="features-list">
                    <li>2 años de garantía extendida</li>
                    <li>Servicio técnico especializado</li>
                    <li>30 días para cambios y devoluciones</li>
                    <li>Mantenimiento preventivo incluido</li>
                    <li>Soporte técnico 24/7</li>
                    <li>Certificación INVIMA vigente</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="related-products">
          <div className="related-products-container">
            <h2 className="related-title">Productos Relacionados</h2>
            <div className="products-grid">
              {relatedProducts.map(relProduct => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductoDetalle;