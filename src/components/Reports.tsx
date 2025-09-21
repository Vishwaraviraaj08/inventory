import React, { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";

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

const reportTypes = [
    "All Products",
    "Low Stock Products",
    "Out of Stock Products",
    "Stock Movements",
    "Revenue Report",
];

const Reports: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [logs, setLogs] = useState<Log[]>([]);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [selectedReport, setSelectedReport] = useState(reportTypes[0]);
    const [reportData, setReportData] = useState<any[]>([]);

    useEffect(() => {
        axios.get("http://localhost:4000/products").then((res) => setProducts(res.data));
        axios.get("http://localhost:4000/logs").then((res) => setLogs(res.data));
    }, []);

    const filterByDate = (logs: Log[]) => {
        if (!fromDate && !toDate) return logs;
        const from = fromDate ? new Date(fromDate).getTime() : 0;
        const to = toDate ? new Date(toDate).getTime() : Infinity;
        return logs.filter((log) => {
            const t = new Date(log.timestamp).getTime();
            return t >= from && t <= to;
        });
    };

    const generateReport = () => {
        let data: any[] = [];

        if (selectedReport === "All Products") {
            data = products.map((p) => ({
                "Product Name": p.name,
                Category: p.category,
                Supplier: p.supplier,
                Stock: p.stock,
                "Minimum Stock": p.msu,
                Price: `${p.price}`,
                "Inventory Value": `${p.stock * p.price}`,
            }));
        } else if (selectedReport === "Low Stock Products") {
            data = products
                .filter((p) => p.stock < p.msu)
                .map((p) => ({
                    "Product Name": p.name,
                    Stock: p.stock,
                    "Minimum Stock": p.msu,
                }));
        } else if (selectedReport === "Out of Stock Products") {
            data = products
                .filter((p) => p.stock === 0)
                .map((p) => ({
                    "Product Name": p.name,
                    Category: p.category,
                    Supplier: p.supplier,
                }));
        } else if (selectedReport === "Stock Movements") {
            const filteredLogs = filterByDate(logs);
            data = filteredLogs.map((log) => ({
                Time: new Date(log.timestamp).toLocaleString(),
                Product: log.currentState?.name || log.prevState?.name,
                Action: log.action,
                "Stock Change":
                    log.prevState && log.currentState
                        ? log.currentState.stock - log.prevState.stock
                        : 0,
            }));
        } else if (selectedReport === "Revenue Report") {
            const filteredLogs = filterByDate(logs);
            data = filteredLogs
                .filter(
                    (log) =>
                        log.action === "UPDATE" &&
                        log.prevState &&
                        log.currentState &&
                        log.prevState.stock > log.currentState.stock
                )
                .map((log) => ({
                    Time: new Date(log.timestamp).toLocaleString(),
                    Product: log.currentState!.name,
                    "Sold Quantity": log.prevState!.stock - log.currentState!.stock,
                    Revenue:
                        "" + (log.prevState!.stock - log.currentState!.stock) * log.prevState!.price,
                }));
        }

        setReportData(data);
    };

    const downloadPDF = () => {
        const doc = new jsPDF();
        let y = 20;

        if (reportData.length === 0) return;

        // Title
        doc.setFontSize(16);
        doc.text(`${selectedReport} Report`, 14, y);
        y += 10;

        // headers
        const headers = Object.keys(reportData[0]);
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        headers.forEach((h, i) => {
            doc.text(h, 14 + i * 35, y);
        });
        y += 8;

        // rows
        doc.setFont("helvetica", "normal");
        reportData.forEach((row) => {
            Object.values(row).forEach((val, i) => {
                doc.text(String(val), 14 + i * 35, y);
            });
            y += 8;
            if (y > 280) {
                doc.addPage();
                y = 20;
            }
        });

        doc.save(`${selectedReport.replace(/\s/g, "_")}.pdf`);
    };

    return (
        <div
            className="container-fluid p-4"
            style={{ backgroundColor: "#212529", minHeight: "100vh", minWidth: "calc(100vw - 320px)"  }}
        >
            <h2 className="text-white mb-4">Reports</h2>

            <div className="row mb-3">
                <div className="col-md-3 mb-2">
                    <select
                        className="form-select"
                        value={selectedReport}
                        onChange={(e) => setSelectedReport(e.target.value)}
                    >
                        {reportTypes.map((r) => (
                            <option key={r} value={r}>
                                {r}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-md-3 mb-2">
                    <input
                        type="date"
                        className="form-control"
                        value={fromDate}
                        onChange={(e) => setFromDate(e.target.value)}
                    />
                </div>

                <div className="col-md-3 mb-2">
                    <input
                        type="date"
                        className="form-control"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                    />
                </div>

                <div className="col-md-3 mb-2 d-flex">
                    <button className="btn btn-primary me-2" onClick={generateReport}>
                        Generate
                    </button>
                    <button className="btn btn-success" onClick={downloadPDF}>
                        Download PDF
                    </button>
                </div>
            </div>

            {/* Report Table */}
            <div className="table-responsive">
                <table
                    className="table table-dark table-striped table-bordered align-middle"
                    style={{ borderColor: "#444" }}
                >
                    <thead className="table-secondary text-dark">
                    <tr>
                        {reportData[0] &&
                            Object.keys(reportData[0]).map((h) => (
                                <th key={h} className="text-center">
                                    {h}
                                </th>
                            ))}
                    </tr>
                    </thead>
                    <tbody>
                    {reportData.map((row, i) => (
                        <tr key={i}>
                            {Object.values(row).map((val, j) => (
                                <td key={j} className="text-center">
                                    {val}
                                </td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Reports;
