import React from "react";
import type {Page} from "../Types.tsx";


interface SidebarProps {
    activePage: Page;
    setActivePage: (page: Page) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
    const navItems: { name: Page; icon: string }[] = [
        { name: 'Dashboard', icon: 'bi-grid-1x2-fill' },
        { name: 'Inventory', icon: 'bi-box-seam-fill' },
        { name: 'Reports', icon: 'bi-file-earmark-bar-graph-fill' },
        { name: 'Manage Categories', icon: 'bi-tags-fill' },
        { name: 'Manage Suppliers', icon: 'bi-truck' },
    ];

    return (
        <nav id="sidebar" className="bg-dark d-flex flex-column flex-shrink-0 p-3">
            <a href="/" className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
                <i className="bi bi-boxes fs-4 me-2"></i>
                <span className="fs-4">Inventory System</span>
            </a>
            <hr />
            <ul className="nav nav-pills flex-column mb-auto">
                {navItems.map(item => (
                    <li className="nav-item" key={item.name}>
                        <a
                            href="#"
                            className={`nav-link text-white ${activePage === item.name ? 'active' : ''}`}
                            onClick={(e) => {
                                e.preventDefault();
                                setActivePage(item.name);
                            }}
                        >
                            <i className={`bi ${item.icon} me-2`}></i>
                            {item.name}
                        </a>
                    </li>
                ))}
            </ul>
            <hr />

        </nav>
    );
};

export default Sidebar;