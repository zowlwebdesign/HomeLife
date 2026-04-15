/**
 * ChatBot Component - Versión 3.0
 * Sistema de menús por ID + búsqueda de texto mejorada
 */

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { faqDatabase, CONTACT_INFO } from '../../data/faqChatbot';
import { useProducts } from '../../context/ProductsContext';
import './ChatBot.css';

// ─── Mapa de menú principal ───────────────────────────────────────────────────
const WHATSAPP_SALES = 'https://wa.me/573052028019';
const WHATSAPP_SUPPORT = 'https://wa.me/573168811431';
const REGISTER_LINK = '/registra-tu-equipo';
const DISTRIBUTOR_LINK = '/distribuidores';

const MAIN_MENU = [
  { label: 'Ventas de productos', action: 'whatsapp-sales' },
  { label: 'Fichas técnicas', action: 'technical-sheets' },
  { label: 'Registrar mi equipo', action: 'register' },
  { label: 'Servicio técnico', action: 'whatsapp-support' },
  { label: 'Atención al cliente', action: 'whatsapp-support' },
  { label: 'Ser distribuidor', action: 'distributor' },
  { label: 'Ver más opciones', action: 'more-options' },
];

const SECONDARY_MENU = [
  { label: 'Productos', section: 'productos' },
  { label: 'Comprar / Pagar', section: 'compra-pago' },
  { label: 'Garantía', section: 'garantía-soporte' },
  { label: 'Mi Cuenta', section: 'cuenta-auth' },
  { label: 'Pedidos y Envío', section: 'compra-pago', filter: 'envío' },
  { label: 'Mantenimiento', section: 'cuidado-uso' },
  { label: 'Blog', section: 'blog-info' },
  { label: 'Políticas', section: 'políticas-legal' },
  { label: 'Contactar', action: 'whatsapp-support' },
];

// Normaliza texto eliminando acentos y pasando a minúsculas
const normalize = (str) =>
  str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

// Palabras vacías que no aportan al matching
const STOPWORDS = new Set([
  'que', 'como', 'cual', 'donde', 'cuanto', 'cuantos', 'cuantas',
  'hay', 'tiene', 'tienen', 'puedo', 'puede', 'para', 'con', 'sin',
  'una', 'uno', 'los', 'las', 'del', 'por', 'sobre', 'qué', 'cómo',
  'cuál', 'dónde', 'nécessito', 'necesito', 'quiero',
]);

const ChatBot = () => {
  const navigate = useNavigate();
  const { productos } = useProducts();

  const makeWelcome = () => ({
    id: 1,
    type: 'bot',
    text: '¡Bienvenido! 👋 Soy Homi, tu asistente virtual inteligente de HomeLife.\n\nEstoy aquí para ayudarte a conectar tu salud con la tecnología.\n\nPara ayudarte mejor, selecciona una de las siguientes opciones 👇',
    timestamp: new Date(),
    hasMainMenu: true,
  });

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([makeWelcome()]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // ─── Búsqueda por texto ────────────────────────────────────────────────────
  const searchFAQ = (userInput) => {
    const normalizedInput = normalize(userInput);
    const words = normalizedInput.split(/\s+/).filter(w => w.length > 2 && !STOPWORDS.has(w));

    if (words.length === 0) return null;

    let results = [];

    faqDatabase.forEach(faq => {
      let score = 0;
      const normQuestion = normalize(faq.question);
      const normKeywords = faq.keywords.map(normalize);

      // Coincidencia exacta de la pregunta completa
      if (normQuestion === normalizedInput) {
        score += 1000;
      } else if (normQuestion.includes(normalizedInput)) {
        score += 600;
      }

      words.forEach(word => {
        // Coincidencia exacta en keywords
        if (normKeywords.includes(word)) score += 80;

        // Coincidencia parcial en keywords
        normKeywords.forEach(kw => {
          if (kw.includes(word) && word.length >= 4) score += 30;
          else if (word.includes(kw) && kw.length >= 4) score += 20;
        });

        // Coincidencia en la pregunta
        if (normQuestion.includes(word) && word.length >= 4) score += 25;
      });

      if (score > 0) results.push({ faq, score });
    });

    results.sort((a, b) => b.score - a.score);
    return results.length > 0 && results[0].score >= 60 ? results[0].faq : null;
  };

  // ─── Obtener FAQs de una sección ──────────────────────────────────────────
  const getFAQsBySection = (section, filterWord = null) => {
    let list = faqDatabase.filter(f => f.section === section);
    if (filterWord) {
      const norm = normalize(filterWord);
      list = list.filter(f =>
        f.keywords.some(k => normalize(k).includes(norm)) ||
        normalize(f.question).includes(norm)
      );
    }
    return list;
  };

  // ─── Añadir mensaje del bot ────────────────────────────────────────────────
  const pushBotMessage = (msgProps) => {
    setMessages(prev => [
      ...prev,
      { id: Date.now(), type: 'bot', timestamp: new Date(), ...msgProps },
    ]);
  };

  // ─── Responder con un FAQ concreto por id ─────────────────────────────────
  const answerFAQ = (faqId) => {
    const faq = faqDatabase.find(f => f.id === faqId);
    if (!faq) return;
    setIsLoading(true);
    setTimeout(() => {
      pushBotMessage({
        text: faq.answer,
        faqId: faq.id,
        navigation: faq.navigation,
        relatedSection: faq.section,
        showRelated: true,
        showBackMenu: true,
      });
      setIsLoading(false);
    }, 350);
  };

  // ─── Mostrar lista de preguntas de una sección ────────────────────────────
  const showSection = (section, filterWord = null, label = null) => {
    const faqs = getFAQsBySection(section, filterWord);
    if (faqs.length === 0) {
      pushBotMessage({
        text: 'No encontré preguntas en esta sección. ¿Quieres que te comunique con un asesor?',
        showContactOptions: true,
        showBackMenu: true,
      });
      return;
    }
    pushBotMessage({
      text: label ? `Aquí están los temas de "${label}":` : 'Selecciona la pregunta que mejor describe tu duda:',
      faqList: faqs,
      showBackMenu: true,
    });
  };

  // ─── Manejar clic en menú principal ───────────────────────────────────────
  const handleMenuClick = (item) => {
    if (item.action === 'whatsapp-sales') {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
      ]);
      const msg = encodeURIComponent('Hola, estoy interesado en adquirir un producto HomeLife. ¿Me pueden ayudar?');
      window.open(`${WHATSAPP_SALES}?text=${msg}`, '_blank');
      return;
    }
    if (item.action === 'whatsapp-support') {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
      ]);
      const msg = encodeURIComponent('Hola, necesito asistencia con un producto HomeLife.');
      window.open(`${WHATSAPP_SUPPORT}?text=${msg}`, '_blank');
      return;
    }
    if (item.action === 'register') {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
      ]);
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        pushBotMessage({
          text: '✅ ¡Claro que sí!\n\nEstamos listos para ayudarte a registrar tu equipo de manera rápida y segura.\n\n🔗 Haz clic en el botón de abajo para realizar el registro:',
          navigation: { link: REGISTER_LINK, label: '📋 Registrar mi Equipo' },
          showBackMenu: true,
        });
      }, 300);
      return;
    }
    if (item.action === 'more-options') {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
      ]);
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        pushBotMessage({
          text: 'Aquí tienes más temas en los que puedo ayudarte:',
          hasSecondaryMenu: true,
          showBackMenu: true,
        });
      }, 300);
      return;
    }
    if (item.action === 'distributor') {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
      ]);
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        pushBotMessage({
          text: '🤝 ¡Excelente decisión!\n\nConoce nuestro programa de distribuidores y únete a la red HomeLife.',
          navigation: { link: DISTRIBUTOR_LINK, label: '🤝 Ver Programa de Distribuidores' },
          showBackMenu: true,
        });
      }, 300);
      return;
    }
    if (item.action === 'technical-sheets') {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
      ]);
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        pushBotMessage({
          text: 'Por favor, selecciona el producto para ver su ficha técnica correspondiente:',
          hasProductList: true,
          showBackMenu: true,
        });
      }, 300);
      return;
    }
    setMessages(prev => [
      ...prev,
      { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
    ]);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showSection(item.section, item.filter || null, item.label);
    }, 300);
  };

  // ─── Manejar clic en menú secundario ─────────────────────────────────
  const handleSecondaryMenuClick = (item) => {
    if (item.action === 'whatsapp-support') {
      setMessages(prev => [
        ...prev,
        { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
      ]);
      const msg = encodeURIComponent('Hola, necesito asistencia con un producto HomeLife.');
      window.open(`${WHATSAPP_SUPPORT}?text=${msg}`, '_blank');
      return;
    }
    setMessages(prev => [
      ...prev,
      { id: Date.now(), type: 'user', text: item.label, timestamp: new Date() },
    ]);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      showSection(item.section, item.filter || null, item.label);
    }, 300);
  };

  // ─── Manejar envío de texto libre ─────────────────────────────────────────
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue.trim();
    setMessages(prev => [
      ...prev,
      { id: Date.now(), type: 'user', text: userText, timestamp: new Date() },
    ]);
    setInputValue('');
    setIsLoading(true);

    setTimeout(() => {
      const match = searchFAQ(userText);
      if (match) {
        pushBotMessage({
          text: match.answer,
          faqId: match.id,
          navigation: match.navigation,
          relatedSection: match.section,
          showRelated: true,
          showBackMenu: true,
        });
      } else {
        pushBotMessage({
          text: 'No encontré una respuesta exacta a tu pregunta \n\nPuedes explorar los temas del menú o hablar directamente con un asesor.',
          showContactOptions: true,
          hasMainMenu: true,
        });
      }
      setIsLoading(false);
    }, 450);
  };

  // ─── Navegación interna ────────────────────────────────────────────────────
  const handleNavigation = (url) => {
    if (url === '#chatbot-contact') {
      handleWhatsAppContact();
    } else {
      // Separar la ruta del hash si lo tiene
      const [path, hash] = url.split('#');
      navigate(path, { state: { scrollTo: hash || null } });
      setIsOpen(false);
    }
  };

  const handleWhatsAppContact = () => {
    const message = encodeURIComponent('Hola, necesito ayuda con un producto HomeLife.');
    window.open(`https://wa.me/${CONTACT_INFO.whatsapp}?text=${message}`, '_blank');
  };

  const resetToMainMenu = () => {
    setMessages([makeWelcome()]);
    setInputValue('');
  };

  // ─── Render de lista de FAQs ──────────────────────────────────────────────
  const renderFaqList = (faqs) => (
    <div className="chatbot-faq-list">
      {faqs.map(faq => (
        <button
          key={faq.id}
          className="chatbot-faq-item"
          onClick={() => answerFAQ(faq.id)}
        >
          {faq.question}
        </button>
      ))}
    </div>
  );

  // ─── Render del menú principal ────────────────────────────────────────────
  const renderMainMenu = () => (
    <div className="chatbot-menu-grid">
      {MAIN_MENU.map((item, idx) => (
        <button
          key={idx}
          className="chatbot-menu-item"
          onClick={() => handleMenuClick(item)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  // ─── Render del menú secundario (opciones anteriores) ────────────────────
  const renderSecondaryMenu = () => (
    <div className="chatbot-menu-grid">
      {SECONDARY_MENU.map((item, idx) => (
        <button
          key={idx}
          className="chatbot-menu-item"
          onClick={() => handleSecondaryMenuClick(item)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  // ─── Render de Lista de Productos (Fichas Técnicas) ──────────────────────
  const renderProductList = () => {
    if (!productos || productos.length === 0) {
      return <div className="chatbot-loading" style={{ marginTop: '10px' }}><span></span><span></span><span></span></div>;
    }
    
    return (
      <div className="chatbot-menu-grid chatbot-products-list" style={{ maxHeight: '250px', overflowY: 'auto', gap: '8px', paddingRight: '5px' }}>
        {productos.map(p => (
          <button
            key={p.id}
            className="chatbot-menu-item"
            style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px' }}
            onClick={() => handleNavigation(`/producto/${p.slug || p.id}#ficha-tecnica`)}
          >
            {p.images && p.images.length > 0 && (
              <img 
                src={p.images[0]} 
                alt={p.name} 
                style={{ width: '32px', height: '32px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }} 
              />
            )}
            <span style={{flex: 1, fontSize: '0.85rem', lineHeight: '1.2'}}>{p.name}</span>
          </button>
        ))}
      </div>
    );
  };

  // ─── Render de FAQs relacionados ──────────────────────────────────────────
  const renderRelated = (section) => {
    const related = getFAQsBySection(section).slice(0, 3);
    if (!related.length) return null;
    return (
      <div className="chatbot-related">
        <p className="chatbot-related-title">También podría interesarte:</p>
        <div className="chatbot-related-items">
          {related.map(faq => (
            <button
              key={faq.id}
              className="chatbot-related-item"
              onClick={() => answerFAQ(faq.id)}
            >
              {faq.question.length > 45 ? faq.question.substring(0, 45) + '…' : faq.question}
            </button>
          ))}
        </div>
      </div>
    );
  };

  // ─── JSX principal ─────────────────────────────────────────────────────────
  return (
    <>
      {/* Widget de ayuda flotante */}
      {!isOpen && (
        <button
          className="chatbot-help-widget"
          onClick={() => setIsOpen(true)}
          aria-label="Abrir chat de soporte"
          title="Abrir chat - HomeLife"
        >
          <div className="chatbot-help-icon-box">
            <svg className="chatbot-help-icon" viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <div className="chatbot-help-content">
            <h3 className="chatbot-help-title">¿Necesitas ayuda?</h3>
            <p className="chatbot-help-subtitle">Chatea con tu asistente</p>
          </div>
        </button>
      )}

      {/* Botón flotante de cerrar (visible solo cuando chat está abierto) */}
      {isOpen && (
        <button
          className="chatbot-close-floating"
          onClick={() => setIsOpen(false)}
          aria-label="Cerrar chat de soporte"
          title="Cerrar chat"
        >
          ✕
        </button>
      )}

      {/* Modal del chat */}
      {isOpen && (
        <div className="chatbot-container">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-content">
              <h3>Homi</h3>
              <p className="chatbot-status">Respuestas instantáneas • {faqDatabase.length} temas</p>
            </div>
            <button
              className="chatbot-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          {/* Mensajes */}
          <div className="chatbot-messages">
            {messages.map(message => (
              <div
                key={message.id}
                className={`chatbot-message ${message.type === 'user' ? 'user-message' : 'bot-message'}`}
              >
                {message.type === 'bot' && <div className="chatbot-avatar">H</div>}

                <div className="chatbot-message-content">
                  <div className="chatbot-message-text">{message.text}</div>

                  {/* Lista de FAQs (modo menú de sección) */}
                  {message.faqList && renderFaqList(message.faqList)}

                  {/* Menú principal */}
                  {message.hasMainMenu && renderMainMenu()}

                  {/* Menú secundario (más opciones) */}
                  {message.hasSecondaryMenu && renderSecondaryMenu()}

                  {/* Lista de productos para fichas técnicas */}
                  {message.hasProductList && renderProductList()}

                  {/* Botón de navegación */}
                  {message.navigation && (
                    <button
                      className="chatbot-nav-btn"
                      onClick={() => handleNavigation(message.navigation.link)}
                    >
                      {message.navigation.label}
                    </button>
                  )}

                  {/* FAQs relacionados */}
                  {message.showRelated && message.relatedSection && renderRelated(message.relatedSection)}

                  {/* Contacto WhatsApp */}
                  {message.showContactOptions && (
                    <div className="chatbot-contact-options">
                      <button className="chatbot-whatsapp-btn" onClick={handleWhatsAppContact}>
                        Contactar por WhatsApp
                      </button>
                    </div>
                  )}

                  {/* Volver al menú */}
                  {message.showBackMenu && (
                    <button className="chatbot-back-menu-btn" onClick={resetToMainMenu}>
                      ⬅️ Menú principal
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Loading */}
            {isLoading && (
              <div className="chatbot-message bot-message">
                <div className="chatbot-avatar">H</div>
                <div className="chatbot-loading">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="chatbot-input-form">
            <input
              ref={inputRef}
              type="text"
              placeholder="O escribe tu pregunta aquí..."
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              disabled={isLoading}
              className="chatbot-input"
              aria-label="Campo de entrada para preguntas"
              maxLength="500"
            />
            <button
              type="submit"
              className="chatbot-send-btn"
              disabled={isLoading || !inputValue.trim()}
              aria-label="Enviar mensaje"
            >
              ➤
            </button>
          </form>

          {/* Footer */}
          <div className="chatbot-footer">
            <p className="chatbot-footer-text">
              ¿Necesitas atención inmediata?{' '}
              <button className="chatbot-footer-link" onClick={handleWhatsAppContact}>
                Escríbenos por WhatsApp
              </button>
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
