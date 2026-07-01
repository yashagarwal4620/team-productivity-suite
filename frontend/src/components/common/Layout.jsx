import Sidebar from './Sidebar';
import Navbar  from './Navbar';

const Layout = ({ children, title }) => (
  <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
    <Sidebar />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
      <Navbar title={title} />
      <main style={{ flex: 1, padding: '1.5rem' }}>
        {children}
      </main>
    </div>
  </div>
);

export default Layout;