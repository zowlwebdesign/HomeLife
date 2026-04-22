import React from 'react';
import './PartnersCarousel.css';

// Lista de logos de empresas (ajusta las rutas según tu proyecto)
const partners = [
  { id: 1, name: 'Allers Group', logo: '/partners/allers.png' },
  { id: 2, name: 'Farmatodo', logo: '/partners/farmatodo.png' },
  { id: 3, name: 'Locatel', logo: '/partners/locatel.png' },
  { id: 4, name: 'Health Company', logo: '/partners/health-company.png' },
  { id: 6, name: 'Tecnomédica', logo: '/partners/tecnomedica.png' },
  { id: 7, name: 'Líneas Hospitalarias', logo: '/partners/lineas-hospitalarias.png' },
  { id: 8, name: 'Pepe Ganga', logo: '/partners/pepeganga.png' },
  { id: 10, name: 'habib', logo: '/partners/habib-droguerias-y-dermocosmetica.png' },
  { id: 11, name: 'ortopedicos', logo: '/partners/ortopedicosfuturo.png' },
  { id: 12, name: 'paguemenos', logo: '/partners/paguemenos.png' },
  { id: 13, name: 'pasteur', logo: '/partners/pasteur.png' },
];

const PartnersCarousel = () => {
  return (
    <section className="partners-section">
      <div className="partners-container">
        <h2 className="partners-title">Empresas que confían en nosotros</h2>
        <div className="partners-marquee">
          <div className="partners-track">
            {/* Primera copia de logos */}
            {partners.map((partner) => (
              <div key={partner.id} className="partner-item">
                <img src={`${partner.logo}?v=2`} alt={partner.name} loading="lazy" />
              </div>
            ))}
            {/* Segunda copia para efecto infinito */}
            {partners.map((partner) => (
              <div key={`dup-${partner.id}`} className="partner-item">
                <img src={`${partner.logo}?v=2`} alt={partner.name} loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PartnersCarousel;