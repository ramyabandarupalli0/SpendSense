import { Link } from "react-router-dom";

function Welcome() {
  return (
    <div className="welcome-page">
      {/* Header */}
      <header className="welcome-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">S</span>
          <span>SpendSense</span>
        </Link>

        <nav className="welcome-nav-links">
          <Link to="/login">Sign In</Link>
          <Link to="/register" className="nav-button">
            Get Started
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <section className="welcome-hero">
        <div className="hero-left">
          <span className="hero-label">
            <span className="hero-label-dot" />
            PERSONAL FINANCE, MADE SIMPLE
          </span>

          <h1>
            Your money,
            <br />
            <span>your decisions.</span>
            <br />
            Your future.
          </h1>

          <p>
            Take control of your finances with a clearer view of your spending,
            smarter monthly budgets, and real-time cashflow intelligence.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-button">
              Start Your Journey →
            </Link>

            <Link to="/login" className="secondary-link">
              Already have an account?
            </Link>
          </div>

          <div className="hero-note">
            <span>✓ Real-time expense tracking</span>
            <span>✓ Category budget alerts</span>
          </div>
        </div>

        {/* Financial preview */}
        <div className="hero-right phone-hero">
          <div className="phone-decoration decoration-one"></div>
          <div className="phone-decoration decoration-two"></div>

          {/* Floating income card */}
          <div className="floating-card income-float">
            <span>Monthly Income</span>
            <strong>+ ₹65,000</strong>
            <small>Credited this month</small>
          </div>

          {/* Phone mockup */}
          <div className="phone-mockup">
            <div className="phone-screen">
              <div className="phone-status">
                <span>9:41</span>
                <span>5G • 100%</span>
              </div>

              <div className="phone-header">
                <div>
                  <span>Welcome back,</span>
                  <h3>My Finances</h3>
                </div>
                <div className="phone-avatar">S</div>
              </div>

              <div className="phone-balance">
                <span>Total Balance</span>
                <h2>₹42,850</h2>
                <small>Available this month</small>
              </div>

              <div className="phone-money-cards">
                <div>
                  <span>Income</span>
                  <strong>₹65,000</strong>
                </div>
                <div>
                  <span>Expenses</span>
                  <strong>₹22,150</strong>
                </div>
              </div>

              <div className="phone-section-heading">
                <h4>Recent Activity</h4>
                <span>View all</span>
              </div>

              <div className="phone-transaction">
                <div className="transaction-icon food-icon">F</div>
                <div>
                  <strong>Food & Dining</strong>
                  <small>Today</small>
                </div>
                <b>-₹650</b>
              </div>

              <div className="phone-transaction">
                <div className="transaction-icon shopping-icon">S</div>
                <div>
                  <strong>Shopping</strong>
                  <small>Yesterday</small>
                </div>
                <b>-₹1,200</b>
              </div>

              <div className="phone-transaction">
                <div className="transaction-icon income-icon">I</div>
                <div>
                  <strong>Salary</strong>
                  <small>25 Nov</small>
                </div>
                <b className="positive-amount">+₹65,000</b>
              </div>

              <div className="phone-bottom-nav">
                <span>Overview</span>
                <span>Activity</span>
                <span>Profile</span>
              </div>
            </div>
          </div>

          {/* Floating expense card */}
          <div className="floating-card expense-float">
            <span>Monthly Expenses</span>
            <strong>₹22,150</strong>
            <small>34% of income spent</small>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="welcome-features">
        <div className="features-heading">
          <span>MADE FOR YOUR EVERYDAY FINANCES</span>
          <h2>Everything you need, in one place.</h2>
        </div>

        <div className="features-grid">
          <div className="feature-item">
            <span className="feature-number">01</span>
            <h3>Track Transactions</h3>
            <p>
              Keep your income and expenses organized with instant search,
              date filtering, and clean categorization.
            </p>
          </div>

          <div className="feature-item">
            <span className="feature-number">02</span>
            <h3>Understand Your Spending</h3>
            <p>
              Discover spending patterns through interactive monthly comparisons
              and category breakdowns.
            </p>
          </div>

          <div className="feature-item">
            <span className="feature-number">03</span>
            <h3>Plan Your Budgets</h3>
            <p>
              Set monthly category limits with automated progress tracking so
              you never overspend unexpectedly.
            </p>
          </div>
        </div>
      </section>

      <footer className="welcome-footer">
        <span>SpendSense © 2026</span>
        <span>See your money differently.</span>
      </footer>
    </div>
  );
}

export default Welcome;