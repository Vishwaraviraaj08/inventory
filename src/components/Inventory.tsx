import React, { useEffect, useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";

export interface Product {
    id: number;
    name: string;
    category: string;
    supplier: string;
    stock: number;
    msu: number;
    price: number;
}

interface LogEntry {
    id?: string;
    action: "ADD" | "UPDATE" | "DELETE";
    timestamp: string;
    prevState: Product | null;
    currentState: Product | null;
}

const Inventory: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [filtered, setFiltered] = useState<Product[]>([]);
    const [newProduct, setNewProduct] = useState<Omit<Product, "id">>({
        name: "",
        category: "",
        supplier: "",
        stock: 0,
        msu: 0,
        price: 0,
    });

    const [searchSupplier, setSearchSupplier] = useState("");
    const [searchProduct, setSearchProduct] = useState("");
    const [searchCategory, setSearchCategory] = useState("");
    const [stockFilter, setStockFilter] = useState("all");

    const [editProduct, setEditProduct] = useState<Product | null>(null); // for modal
    const [showModal, setShowModal] = useState(false);


    const [addStock, setAddStock] = useState("0");
    const [removeStock, setRemoveStock] = useState("0");



    const API_URL = "http://localhost:4000/products"; // json-server URL
    const LOG_URL = "http://localhost:4000/logs";


    const logAction = async (action: "ADD" | "UPDATE" | "DELETE", prevState: Product | null, currentState: Product | null) => {
        try {
            await axios.post(LOG_URL, {
                action,
                timestamp: new Date().toISOString(),
                prevState,
                currentState,
            });
        } catch (err) {
            console.error("Logging failed:", err);
        }
    };


    useEffect(() => {
        axios.get(API_URL).then((res) => {
            setProducts(res.data);
            setFiltered(res.data);
        });
    }, []);

    useEffect(() => {
        let temp = [...products];

        if (searchSupplier)
            temp = temp.filter((p) =>
                p.supplier.toLowerCase().includes(searchSupplier.toLowerCase())
            );
        if (searchProduct)
            temp = temp.filter((p) =>
                p.name.toLowerCase().includes(searchProduct.toLowerCase())
            );
        if (searchCategory)
            temp = temp.filter((p) =>
                p.category.toLowerCase().includes(searchCategory.toLowerCase())
            );

        if (stockFilter === "low") temp = temp.filter((p) => p.stock < p.msu);
        else if (stockFilter === "out") temp = temp.filter((p) => p.stock === 0);

        setFiltered(temp);
    }, [searchSupplier, searchProduct, searchCategory, stockFilter, products]);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await axios.post(API_URL, newProduct);
        setProducts([...products, res.data]);
        await logAction("ADD", null, res.data);
        setNewProduct({
            name: "",
            category: "",
            supplier: "",
            stock: 0,
            msu: 0,
            price: 0,
        });
    };

    const handleDelete = async (id: number) => {
        const prev = products.find((p) => p.id === id) || null;
        await axios.delete(`${API_URL}/${id}`);
        setProducts(products.filter((p) => p.id !== id));
        await logAction("DELETE", prev, null);
    };

    const handleEdit = (product: Product) => {
        setEditProduct(product);
        setAddStock(0);
        setRemoveStock(0);
        setShowModal(true);
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editProduct) return;
        const prev = products.find((p) => p.id === editProduct.id) || null;
        

        try {
            // check ID exists
            console.log("Updating product:", editProduct);

            const res = await axios.put(
                `http://localhost:4000/products/${editProduct.id}`,
                editProduct
            );

            setProducts(products.map((p) => (p.id === editProduct.id ? res.data : p)));
            await logAction("UPDATE", prev, res.data);
            setShowModal(false);
            setEditProduct(null);
        } catch (err) {
            console.error("Update failed:", err);
        }
    };


    return (
        <div
            // id="main-content"
            className="container-fluid text-light p-4"
            style={{ minHeight: "100vh", backgroundColor: "#212529" }}
        >
            <div className="row">
                {/* Left: Add Form */}
                <div className="col-md-8">
                    <h3 className="text-white">Add Product</h3>
                    <form className="row g-3 mb-4" onSubmit={handleAdd}>
                        <div className="col-md-6 mb-1">
                            <label className="form-label">Product Name</label>
                            <input
                                type="text"
                                className="form-control"
                                value={newProduct.name}
                                onChange={(e) =>
                                    setNewProduct({ ...newProduct, name: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="col-md-6 mb-1">
                            <label className="form-label">Category</label>
                            <input
                                type="text"
                                className="form-control"
                                value={newProduct.category}
                                onChange={(e) =>
                                    setNewProduct({ ...newProduct, category: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="col-md-6 mb-1">
                            <label className="form-label">Supplier</label>
                            <input
                                type="text"
                                className="form-control"
                                value={newProduct.supplier}
                                onChange={(e) =>
                                    setNewProduct({ ...newProduct, supplier: e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="col-md-3 mb-1">
                            <label className="form-label">Stock</label>
                            <input
                                type="number"
                                className="form-control"
                                value={newProduct.stock}
                                onChange={(e) =>
                                    setNewProduct({ ...newProduct, stock: +e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="col-md-3 mb-1">
                            <label className="form-label">MSU</label>
                            <input
                                type="number"
                                className="form-control"
                                value={newProduct.msu}
                                onChange={(e) =>
                                    setNewProduct({ ...newProduct, msu: +e.target.value })
                                }
                                required
                            />
                        </div>

                        <div className="col-md-3 mb-1">
                            <label className="form-label">Price</label>
                            <input
                                type="number"
                                className="form-control"
                                value={newProduct.price}
                                onChange={(e) =>
                                    setNewProduct({...newProduct, price: +e.target.value})
                                }
                                required
                            />
                        </div>

                        <div className="col-md-3 mb-1 d-flex align-items-end">
                            <button className="btn btn-success w-100" type="submit">
                                Add
                            </button>
                        </div>
                    </form>

                </div>

                {/* Right: Filters */}
                <div className="col-md-4 d-flex justify-content-center flex-column ">
                    <h4>Filters</h4>
                    <div className={"mb-5"}>
                        <input
                            type="text"
                            className="form-control mb-2"
                            placeholder="Filter by Supplier"
                            value={searchSupplier}
                            onChange={(e) => setSearchSupplier(e.target.value)}
                        />
                        <input
                            type="text"
                            className="form-control mb-2"
                            placeholder="Filter by Category"
                            value={searchCategory}
                            onChange={(e) => setSearchCategory(e.target.value)}
                        />
                        <select
                            className="form-select"
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value)}
                        >
                            <option value="all">All Stock</option>
                            <option value="low">Stock &lt; MSU</option>
                            <option value="out">Out of Stock</option>
                        </select>
                    </div>
                    <input
                        type="text"
                        className="form-control mb-2 mt-5"
                        placeholder="Search by Product"
                        value={searchProduct}
                        onChange={(e) => setSearchProduct(e.target.value)}
                    />
                </div>
            </div>

            {/* Table */}
            <table className="table table-dark table-striped mt-4">
                <thead>
                <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Supplier</th>
                    <th>Stock</th>
                    <th>MSU</th>
                    <th>Price</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {filtered.map((p) => (
                    <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{p.supplier}</td>
                        <td>{p.stock}</td>
                        <td>{p.msu}</td>
                        <td>{p.price}</td>
                        <td>
                            <button
                                className="btn btn-sm btn-primary me-2"
                                onClick={() => handleEdit(p)}
                            >
                                <FaEdit />
                            </button>
                            <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDelete(p.id)}
                            >
                                <FaTrash />
                            </button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </table>

            {/* ✅ Edit Modal */}
            {showModal && editProduct && (
                <div
                    className="modal fade show"
                    style={{ display: "block", background: "rgba(0,0,0,0.6)" }}
                >
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content bg-dark text-light">
                            <div className="modal-header">
                                <h5 className="modal-title">Edit Product</h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setShowModal(false)}
                                ></button>
                            </div>
                            <form onSubmit={handleUpdate}>
                                <div className="modal-body row g-3">
                                    {/* Product Name */}
                                    <div className="col-md-6">
                                        <label className="form-label">Product Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editProduct.name}
                                            onChange={(e) =>
                                                setEditProduct({...editProduct, name: e.target.value})
                                            }
                                            required
                                        />
                                    </div>

                                    {/* Category */}
                                    <div className="col-md-6">
                                        <label className="form-label">Category</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editProduct.category}
                                            onChange={(e) =>
                                                setEditProduct({...editProduct, category: e.target.value})
                                            }
                                            required
                                        />
                                    </div>

                                    {/* Supplier */}
                                    <div className="col-md-6">
                                        <label className="form-label">Supplier</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editProduct.supplier}
                                            onChange={(e) =>
                                                setEditProduct({...editProduct, supplier: e.target.value})
                                            }
                                            required
                                        />
                                    </div>

                                    {/* Stock Modification */}
                                    <div className="col-md-6">
                                        <label className="form-label">
                                            Stock ({editProduct.stock} + {addStock || 0} - {removeStock || 0} ={" "}
                                            {Math.max(0, editProduct.stock + Number(addStock || 0) - Number(removeStock || 0))})
                                        </label>
                                        <div className="d-flex gap-2">
                                            <input
                                                type="number"
                                                className="form-control"
                                                placeholder="Add Stock"
                                                value={addStock}
                                                min={0}
                                                onChange={(e) => setAddStock(e.target.value)}
                                            />
                                            <input
                                                type="number"
                                                className="form-control"
                                                placeholder="Remove Stock"
                                                value={removeStock}
                                                min={0}
                                                onChange={(e) => setRemoveStock(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* MSU */}
                                    <div className="col-md-3">
                                        <label className="form-label">MSU</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={editProduct.msu}
                                            onChange={(e) =>
                                                setEditProduct({...editProduct, msu: +e.target.value})
                                            }
                                            required
                                        />
                                    </div>

                                    {/* Price */}
                                    <div className="col-md-3">
                                        <label className="form-label">Price</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            value={editProduct.price}
                                            onChange={(e) =>
                                                setEditProduct({...editProduct, price: +e.target.value})
                                            }
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Modal Footer */}
                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => {
                                            setShowModal(false);
                                            setAddStock("0");
                                            setRemoveStock("0");
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className="btn btn-success"
                                        type="submit"
                                        onClick={() => {
                                            // Update stock before sending PUT
                                            setEditProduct({
                                                ...editProduct,
                                                stock: Math.max(
                                                    0,
                                                    editProduct.stock + Number(addStock || 0) - Number(removeStock || 0)
                                                ),
                                            });

                                            // Reset add/remove stock after saving
                                            setAddStock("0");
                                            setRemoveStock("0");
                                        }}
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>


                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
