function Navbar() {
  let userName = "Welcome!";
  let initial = "S";

  try {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    if (storedUser?.full_name) {
      userName = storedUser.full_name;
      initial = storedUser.full_name.charAt(0).toUpperCase();
    }
  } catch {
    // Fallback to default greeting
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo-mark">S</div>
        <div className="navbar-brand-text">
          <h2>SpendSense</h2>
          <span>Personal Finance Intelligence</span>
        </div>
      </div>

      <div className="navbar-profile">
        <span className="navbar-avatar">{initial}</span>
        <span>{userName}</span>
      </div>
    </nav>
  );
}

export default Navbar;