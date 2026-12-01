import "./App.css";
import { BrowserRouter,Routes,Route,Navigate } from "react-router-dom";
import Welcome from "./pages/Welcome";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Overview from "./pages/Overview";
import Transactions from "./pages/Transactions";
import Analytics from "./pages/Analytics";
import Budgets from "./pages/Budgets";
import Profile from "./pages/Profile";
import ProtectedRoute  from "./components/ProtectedRoute";

import MainLayout from "./components/MainLayout";

function App(){
  return(
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />

        <Route element={<ProtectedRoute/>}>
          <Route element={<MainLayout />}>
            <Route path="/overview" element={<Overview/>} />
            <Route path="/transactions" element={<Transactions/>} />
            <Route path="/analytics" element={<Analytics/>} />
            <Route path="/budgets" element={<Budgets/>} />
            <Route path="/profile" element={<Profile/>} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace/>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
