import React, { useEffect, useState } from "react";
import axios from "axios";

interface Product {
    id: string;
    name: string;
    category: string;
    supplier: string;
    stock: number;
    msu: number;
    price: number;
}

const ManageCategories: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<string[]>([]);

    useEffect(() => {
        axios.get("http://localhost:4000/products").then((res) => {
            setProducts(res.data);
            // Extract unique categories
            const uniqueCategories: Product[] = Array.from(new Set(res.data.map((p: Product) => p.category)));
            setCategories(uniqueCategories);
        });
    }, []);

    return (
        <div
            className="container-fluid p-4"
            style={{ backgroundColor: "#212529", minHeight: "100vh", minWidth: "calc(100vw - 320px)"  }}
        >
            <h2 className="text-white mb-4">Manage Categories</h2>

            {categories.map((category) => (
                <div key={category} className="mb-5">
                    <h4 className="text-white mb-3">{category}</h4>
                    <div className="table-responsive">
                        <table
                            className="table table-dark table-striped table-bordered align-middle"
                            style={{ borderColor: "#444" }}
                        >
                            <thead className="table-secondary text-dark">
                            <tr>
                                <th className="text-center">Product Name</th>
                                <th className="text-center">Supplier</th>
                                <th className="text-center">Stock</th>
                                <th className="text-center">Minimum Stock</th>
                                <th className="text-center">Price (₹)</th>
                                <th className="text-center">Inventory Value (₹)</th>
                            </tr>
                            </thead>
                            <tbody>
                            {products
                                .filter((p) => p.category === category)
                                .map((p) => (
                                    <tr key={p.id}>
                                        <td className="text-center">{p.name}</td>
                                        <td className="text-center">{p.supplier}</td>
                                        <td className="text-center">{p.stock}</td>
                                        <td className="text-center">{p.msu}</td>
                                        <td className="text-center">{p.price}</td>
                                        <td className="text-center">{p.stock * p.price}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ManageCategories;
