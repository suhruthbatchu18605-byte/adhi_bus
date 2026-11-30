function Footer() {
  return (
    <footer className="footer" id="about">
      <div className="footer-content">
        <div className="footer-section">
          <h3>🚌 ABHI BUS</h3>
          <p>Your journey, our responsibility. Booking buses across India with comfort, safety, and transparent pricing.</p>
        </div>
        <div className="footer-section">
          <h4>Popular Routes</h4>
          <ul>
            <li>Chennai → Bangalore</li>
            <li>Bangalore → Hyderabad</li>
            <li>Hyderabad → Vijayawada</li>
            <li>Mumbai → Pune</li>
          </ul>
        </div>
        <div className="footer-section">
          <h4>Customer Support</h4>
          <p>📧 support@abhibus.com</p>
          <p>📞 1800-123-4567 (Toll Free)</p>
          <p>⏰ Available 24x7</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} ABHI BUS. All rights reserved. Built for College Project Demonstration.</p>
      </div>
    </footer>
  );
}

export default Footer;
