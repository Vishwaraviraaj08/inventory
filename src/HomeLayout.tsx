import {useState} from "react";
import type {Page} from "./Types.tsx";
// import Inventory from "./components/Inventory.tsx";
import Sidebar from "./components/Sidebar.tsx";
import Inventory from "./components/Inventory.tsx";
import Dashboard from "./components/Dashboard.tsx";
import Reports from "./components/Reports.tsx";
import ManageCategories from "./components/ManageCategories.tsx";
import ManageSuppliers from "./components/ManageSuppliers.tsx";

const App = () => {
    const [activePage, setActivePage] = useState<Page>('Dashboard');

    return (
        <>
            <style>
                {`
                        body {
                            display: flex;
                            min-height: 100vh;
                            overflow-x: hidden; /* Prevent horizontal scroll */
                        }
                        #sidebar {
                            width: 280px;
                            min-height: 100vh;
                            position: fixed;
                            top: 0;
                            left: 0;
                            bottom: 0;
                            z-index: 1000;
                        }
                        #main-content {
                            margin-left: 280px;
                            padding: 20px;
                            width: calc(100% - 280px);
                            background-color: #212529;
                        }
                        .nav-pills .nav-link.active, .nav-pills .show>.nav-link {
                            background-color: #6610f2; /* A rich purple for active state */
                        }
                    `}
            </style>


        <Sidebar activePage={activePage} setActivePage={setActivePage} />
            <div id="main-content">
                {activePage === "Inventory" && <Inventory/>}
                {activePage === "Dashboard" && <Dashboard/>}
                {activePage === "Reports" && <Reports/>}
                {activePage === "Manage Categories" && <ManageCategories/>}
                {activePage === "Manage Suppliers" && <ManageSuppliers/>}
            </div>
        </>
    );
};

export default App;