import React from 'react';
import './ValueProposition.css';

const propositions = [
  {
    id: 1,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
    title: 'CERTIFICACIONES',
    description: 'Nuestros productos cuentan con registro sanitario Invima vigente y recomendaciones por asociaciones de alto reconocimiento ACD  y FCC.  ISO 13485',
  },
  {
    id: 2,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    title: 'ALTA CALIDAD ',
    description: 'Equipos fabricados con los mas altos estándares internacionales, de precisión, calidad e innovación tecnológica.',
  },
  {
    id: 3,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
      </svg>
    ),
    title: 'GARANTIA',
    description: 'Garantía extendida y soporte técnico especializado durante toda la vida del producto.',
  },
  {
    id: 4,
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    title: 'EXCELENCIA EN SERVICIO ',
    description: 'Respaldo y acompañamiento profesional personalizado en todo el proceso de venta, postventa y atención de PQRS.',
  },
];

const ValueProposition = () => {
  return (
    <section className="value-section">
      <div className="value-container">
        <h2 className="value-title">¿Por qué elegir HomeLife?</h2>
        <div className="value-grid">
          {propositions.map((prop) => (
            <div key={prop.id} className="value-card">
              <div className="value-icon">{prop.icon}</div>
              <h3 className="value-card-title">{prop.title}</h3>
              <p className="value-card-description">{prop.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ValueProposition;