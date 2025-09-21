import { useEffect, useState } from "react";
import axios from "axios";
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
    PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line
} from "recharts";

interface Product {
    id: string;
    name: string;
    category: string;
    supplier: string;
    stock: number;
    msu: number;
    price: number;
}

interface Log {
    id: string;
    action: "ADD" | "UPDATE" | "DELETE";
    timestamp: string;
    prevState: Product | null;
    currentState: Product | null;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];




export default function Dashboard() {

    const [products, setProducts] = useState<Product[]>([]);
    const [logs, setLogs] = useState<Log[]>([]);

    useEffect(() => {
        axios.get("http://localhost:4000/products").then((res) => setProducts(res.data));
        axios.get("http://localhost:4000/logs").then((res) => setLogs(res.data));
    }, []);

    // Summary stats
    const totalProducts = products.length;
    const lowStockItems = products.filter((p) => p.stock < p.msu).length;
    const outOfStockItems = products.filter((p) => p.stock === 0).length;

    const totalRevenue = logs.reduce((sum, log) => {
        if (log.action === "UPDATE" && log.prevState && log.currentState) {
            const sold = log.prevState.stock - log.currentState.stock;
            return sold > 0 ? sum + sold * log.prevState.price : sum;
        }
        return sum;
    }, 0);

    const salesCount: { [key: string]: number } = {};
    logs.forEach((log) => {
        if (log.action === "UPDATE" && log.prevState && log.currentState) {
            const sold = log.prevState.stock - log.currentState.stock;
            if (sold > 0) {
                salesCount[log.currentState.id] = (salesCount[log.currentState.id] || 0) + sold;
            }
        }
    });

    const topSellingProductId = Object.keys(salesCount).reduce((a, b) =>
            (salesCount[a] || 0) > (salesCount[b] || 0) ? a : b,
        ""
    );
    const topSellingProduct = products.find((p) => p.id === topSellingProductId)?.name || "N/A";

    const productDistribution = products.map((p) => ({
        name: p.name,
        value: p.stock,
    }));

    const recentStockMovements = logs
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 5)
        .map((log) => ({
            time: new Date(log.timestamp).toLocaleTimeString(),
            product: log.currentState?.name || log.prevState?.name,
            change: log.prevState && log.currentState ? log.currentState.stock - log.prevState.stock : 0,
        }));



    return <>
        <div
            className="container-fluid px-4"
            style={{
                minHeight: "100vh",
                backgroundColor: "#212529",
                minWidth: "calc(100vw - 320px)" // ← note the spaces around '-'
            }}
        >
        <h1 className="mt-4 text-white">Dashboard</h1>
            {/* Top stats */}
            <div className="row mb-4">
                <div className="col-md-2">
                    <div className="card bg-secondary text-white p-3">
                        <h6>Total Products</h6>
                        <h4>{totalProducts}</h4>
                    </div>
                </div>
                <div className="col-md-2">
                    <div className="card bg-warning text-dark p-3">
                        <h6>Low Stock Items</h6>
                        <h4>{lowStockItems}</h4>
                    </div>
                </div>
                <div className="col-md-2">
                    <div className="card bg-danger text-white p-3">
                        <h6>Out of Stock</h6>
                        <h4>{outOfStockItems}</h4>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-success text-white p-3">
                        <h6>Total Revenue</h6>
                        <h4>₹{totalRevenue}</h4>
                    </div>
                </div>
                <div className="col-md-3">
                    <div className="card bg-info text-dark p-3">
                        <h6>Top Selling Product</h6>
                        <h4>{topSellingProduct}</h4>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="row">
                <div className="col-md-6 mb-4 pb-0">
                    <div className="card p-3 bg-dark text-light">
                        <h6>Inventory Total Value</h6>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={products}  margin={{ top: 20, right: 20, left: 20, bottom: 60 }}>
                                <XAxis dataKey="name" tick={{ fill: "#fff", fontSize: 10 }} interval={0} angle={-45}
                                       textAnchor="end"  />
                                <YAxis tick={{ fill: "#fff" }} />
                                <Tooltip formatter={(value: any) => `₹${value}`}
                                         labelStyle={{ color: "#000" }} />
                                <Bar dataKey={(p) => p.stock * p.price} fill="#00C49F" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="col-md-6 mb-4">
                    <div className="card p-3 bg-dark text-light">
                        <h6>Product Stock Distribution</h6>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie data={productDistribution} dataKey="value" nameKey="name" outerRadius={100} fill="#8884d8"
                                     label={({ name, value }) => `${name}: ${value}`}>
                                    {productDistribution.map((_entry, index) => (
                                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(value: any, name: any) => [`${value}`, `${name}`]}
                                    contentStyle={{ backgroundColor: "#fff", color: "#000", borderRadius: "5px" }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="col-md-12 mb-4">
                    <div className="card p-3 bg-dark text-light">
                        <h6>Recent Stock Movements</h6>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={recentStockMovements}>
                                <XAxis dataKey="time" tick={{ fill: "#fff" }} />
                                <YAxis tick={{ fill: "#fff" }} />
                                <Tooltip contentStyle={{ backgroundColor: "#fff", color: "#000" }} />
                                <Legend />
                                <Line type="monotone" dataKey="change" stroke="#FF8042" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
    </div>
    </>
};
