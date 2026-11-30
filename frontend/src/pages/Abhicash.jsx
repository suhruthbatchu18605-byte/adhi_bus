import AbhiBusBottomNav from "../components/AbhiBusBottomNav";

function Abhicash() {
  return (
    <div className="tab-page-container">
      <header className="simple-page-header">
        <h2>💰 Abhicash Wallet</h2>
      </header>

      <main className="tab-page-body">
        <div className="wallet-balance-card">
          <span className="wallet-label">Total Abhicash Balance</span>
          <span className="wallet-balance-amount">₹250.00</span>
          <p className="wallet-hint">
            Usable on your upcoming bus and train bookings for instant discounts.
          </p>
          <div className="wallet-actions">
            <button
              type="button"
              className="btn-wallet-action"
              onClick={() => alert("Promo code ABHI100 applied!")}
            >
              + Add Voucher
            </button>
            <button
              type="button"
              className="btn-wallet-action outline"
              onClick={() => alert("Abhicash is auto-applied at checkout!")}
            >
              How to Use
            </button>
          </div>
        </div>

        <div className="wallet-history-card">
          <h4>Recent Transactions</h4>
          <div className="history-item">
            <div className="h-left">
              <strong>Welcome Bonus</strong>
              <span>College Project Demo Credit</span>
            </div>
            <span className="h-amount positive">+ ₹250</span>
          </div>
        </div>
      </main>

      <AbhiBusBottomNav />
    </div>
  );
}

export default Abhicash;
