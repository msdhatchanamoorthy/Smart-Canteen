import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Search, Package, AlertCircle, CheckCircle, X, RefreshCw } from 'lucide-react';
import { fixImageUrl } from '../utils/imageUtils';
import { TableRowSkeleton } from '../components/Skeleton';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const navigate = useNavigate();
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [toast, setToast] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const { user } = useAuth();

    const showToast = (msg, type = 'success') => {
        setToast({ msg, type });
        setTimeout(() => setToast(null), 3000);
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/api/menu');
            setProducts(data);
            setFiltered(data);
        } catch (err) {
            showToast("Failed to fetch products", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        const result = products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.category.toLowerCase().includes(search.toLowerCase())
        );
        setFiltered(result);
    }, [search, products]);

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await axios.delete(`/api/menu/${id}`);
                setProducts(products.filter(p => p._id !== id));
                showToast(`"${name}" removed from menu`);
            } catch (err) {
                showToast("Failed to delete product", "error");
            }
        }
    };

    const handleSave = async (formData) => {
        try {
            // Auto-set availability based on stock
            const payload = { ...formData, isAvailable: formData.stock > 0 };

            if (editingProduct) {
                await axios.put(`/api/menu/${editingProduct._id}`, payload);
                showToast(`"${formData.name}" updated`);
            } else {
                await axios.post('/api/menu', payload);
                showToast(`"${formData.name}" added to menu`);
            }
            fetchProducts();
        } catch (err) {
            showToast("Failed to save product", "error");
            throw err;
        }
    };

    return (
        <div className="space-y-6">
            {/* Toast Notification */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.9 }}
                        className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-2xl shadow-xl text-sm font-semibold flex items-center gap-2 ${toast.type === 'error'
                            ? 'bg-red-50 border border-red-200 text-red-700'
                            : 'bg-green-50 border border-green-200 text-green-700'
                            }`}
                    >
                        {toast.type === 'error' ? <AlertCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
                        {toast.msg}
                        <button onClick={() => setToast(null)} className="ml-1 opacity-60 hover:opacity-100">
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header */}
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Product Management</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Manage your canteen menu items</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchProducts}
                        className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 bg-white border border-gray-200 px-3 py-2 rounded-xl transition shadow-sm"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                        className="flex items-center bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition shadow-md shadow-indigo-100"
                        onClick={() => navigate('/admin/products/add')}
                    >
                        <Plus className="h-5 w-5 mr-1" />
                        Add Product
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Total Items</p>
                    <p className="text-2xl font-bold text-gray-900">{products.length}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Out of Stock</p>
                    <p className="text-2xl font-bold text-red-600">{products.filter(p => p.stock === 0).length}</p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Unique Categories</p>
                    <p className="text-2xl font-bold text-indigo-600">{new Set(products.map(p => p.category)).size}</p>
                </div>
            </div>

            {/* Search & Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 bg-gray-50/50 border-b border-gray-100">
                    <div className="relative max-w-sm">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-white pl-10 pr-4 py-2.5 block w-full border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-400 transition sm:text-sm"
                            placeholder="Search products or categories..."
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-gray-50/80">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Price</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-50">
                            {loading ? (
                                [...Array(8)].map((_, i) => <TableRowSkeleton key={i} cols={5} />)
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        <Package className="h-12 w-12 mx-auto mb-2 opacity-20" />
                                        <p>No products found matching your search</p>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((product) => (
                                    <motion.tr
                                        key={product._id}
                                        layout
                                        className="hover:bg-gray-50/50 transition"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-11 w-11">
                                                    <img
                                                        className="h-11 w-11 rounded-xl object-cover bg-gray-100 ring-1 ring-gray-100"
                                                        src={fixImageUrl(product.image)}
                                                        alt={product.name}
                                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/150'; }}
                                                    />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-bold text-gray-900">{product.name}</div>
                                                    <div className="text-xs text-gray-400 truncate max-w-[180px]">{product.description || 'No description'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-indigo-50 text-indigo-700">
                                                {product.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-gray-900">
                                            ₹{product.price}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <span className={`text-sm font-bold ${product.stock < 10 ? 'text-red-500' : 'text-gray-700'}`}>
                                                    {product.stock}
                                                </span>
                                                {product.stock === 0 && (
                                                    <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded uppercase">Out</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
                                                    onClick={() => { setEditingProduct(product); setShowModal(true); }}
                                                >
                                                    <Edit2 className="h-4.5 w-4.5" />
                                                </button>
                                                <button
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition"
                                                    onClick={() => handleDelete(product._id, product.name)}
                                                >
                                                    <Trash2 className="h-4.5 w-4.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <ProductModal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    product={editingProduct}
                    onSave={handleSave}
                />
            </div>
        </div>
    );
};

// ─── Product Modal ───────────────────────────────────────────────────────────
const ProductModal = ({ isOpen, onClose, product, onSave }) => {
    const [formData, setFormData] = useState({
        name: '', category: 'Lunch', price: '', stock: 10, lowStockThreshold: 5, description: '', image: '', isAvailable: true
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (product) setFormData(product);
        else setFormData({ name: '', category: 'Lunch', price: '', stock: 10, lowStockThreshold: 5, description: '', image: '', isAvailable: true });
    }, [product, isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSave(formData);
            onClose();
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden border border-gray-100"
            >
                <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-xl font-black text-gray-900">{product ? 'Edit Product' : 'Add New Product'}</h3>
                    <button onClick={onClose} className="p-2 hover:bg-white rounded-xl transition text-gray-400 hover:text-gray-900 shadow-sm border border-transparent hover:border-gray-100">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Product Name</label>
                            <input
                                required
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-50 transition outline-none"
                                placeholder="e.g. Gourmet Burger"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Category</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-50 transition outline-none bg-white font-bold text-gray-700"
                            >
                                <option>Breakfast</option>
                                <option>Lunch</option>
                                <option>Snacks</option>
                                <option>Drinks</option>
                                <option>Dinner</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Price (₹)</label>
                            <input
                                required
                                type="number"
                                value={formData.price}
                                onChange={e => setFormData({ ...formData, price: e.target.value })}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-50 transition outline-none font-bold text-indigo-600"
                                placeholder="0.00"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Stock</label>
                            <input
                                required
                                type="number"
                                value={formData.stock}
                                onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-50 transition outline-none font-bold"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Low Warning</label>
                            <input
                                required
                                type="number"
                                value={formData.lowStockThreshold}
                                onChange={e => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-50 transition outline-none font-bold text-orange-600"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-indigo-50 transition outline-none min-h-[80px]"
                            placeholder="Describe the dish..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-indigo-700 transition shadow-xl shadow-indigo-100 disabled:opacity-50 mt-4 flex items-center justify-center gap-2"
                    >
                        {loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : product ? 'Update Product' : 'Create Product'}
                    </button>
                </form>
            </motion.div>
        </div>
    );
};

export default AdminProducts;
