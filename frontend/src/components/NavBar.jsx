import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, role, token, logout } = useAuth();
  const navigate = useNavigate();
  return <header className="nav-shell"><nav aria-label="Main navigation">
    <Link className="brand title-1" to={token ? (role === 'doctor' ? '/doctor' : '/book') : '/'}>
      <span className="brand-mark" aria-hidden="true">+</span>MediSlot
    </Link>
    {token && <div className="nav-links">
      {role === 'patient' && <><NavLink to="/book">Book a visit</NavLink><NavLink to="/my-appointments">My appointments</NavLink></>}
      {role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
    </div>}
    <div className="nav-account">{user && <span className="caption-2">{user.name}</span>}
      {token && <button className="secondary button-sm" onClick={() => { logout(); navigate('/'); }}>Log out</button>}
      {!token && <span className="caption-2">Clinic appointment system</span>}
    </div>
  </nav></header>;
}
