import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ChevronLeft, Plus, Package, IndianRupee, Tag,
    Layers, Image as ImageIcon, FileText, Loader2, CheckCircle, AlertCircle, Upload, X
} from 'lucide-react';
import { toast } from 'react-toastify';

const CATEGORIES = ['Breakfast', 'Lunch', 'Snacks', 'Drinks', 'Dinner'];

const AdminAddFood = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        category: 'Lunch',
        stock: '',
        image: '',
        description: '',
        lowStockThreshold: 5
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validation
        if (!file.type.match('image.*')) {
            toast.error('Please select an image file (jpg/png)');
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            toast.error('File size should be less than 2MB');
            return;
        }

        setImageFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const submitData = new FormData();
            Object.keys(formData).forEach(key => {
                submitData.append(key, formData[key]);
            });

            if (imageFile) {
                submitData.append('image', imageFile);
            }

            // Using FormData for multipart/form-data
            await axios.post('/api/admin/add', submitData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.success('Food item added successfully! 🍱');
            navigate('/admin/products');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to add food item');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/admin/products')}
                        className="p-2.5 rounded-2xl bg-white border border-gray-100 hover:bg-gray-50 transition text-gray-500 shadow-sm"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-black text-gray-900">Add New Food</h1>
                        <p className="text-gray-500 font-medium">Create a delicious addition to your menu</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left Side: Basic Info */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white rounded-[2.5rem] shadow-xl shadow-indigo-100/20 p-8 border border-gray-100 space-y-6">
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                <Package className="h-3 w-3" /> Food Name
                            </label>
                            <input
                                required
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Gourmet Chicken Pizza"
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none transition-all"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                    <IndianRupee className="h-3 w-3" /> Price
                                </label>
                                <input
                                    required
                                    type="number"
                                    name="price"
                                    value={formData.price}
                                    onChange={handleChange}
                                    placeholder="249"
                                    className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none transition-all"
                                />
                            </div>
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                    <Tag className="h-3 w-3" /> Category
                                </label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none transition-all appearance-none cursor-pointer"
                                >
                                    {CATEGORIES.map(cat => (
                                        <option key={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                <FileText className="h-3 w-3" /> Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Succulent roasted chicken with mozzarella cheese and a hint of basil..."
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none transition-all resize-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Right Side: Stock & Image */}
                <div className="space-y-6">
                    <div className="bg-white rounded-[2.5rem] shadow-xl shadow-indigo-100/20 p-8 border border-gray-100 gap-6 flex flex-col">
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                <Layers className="h-3 w-3" /> Initial Stock
                            </label>
                            <input
                                required
                                type="number"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="50"
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-4">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                <AlertCircle className="h-3 w-3 text-orange-500" /> Low Stock Warning
                            </label>
                            <input
                                required
                                type="number"
                                name="lowStockThreshold"
                                value={formData.lowStockThreshold}
                                onChange={handleChange}
                                placeholder="5"
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-orange-500 focus:bg-white rounded-2xl px-6 py-4 font-bold text-gray-700 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-4">
                            <label className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest ml-1">
                                <ImageIcon className="h-3 w-3" /> Food Image
                            </label>

                            {!imagePreview ? (
                                <label className="flex flex-col items-center justify-center w-full h-48 bg-gray-50 border-2 border-dashed border-gray-200 rounded-3xl cursor-pointer hover:bg-gray-100 hover:border-indigo-300 transition-all group">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-gray-400 group-hover:text-indigo-500">
                                        <Upload className="w-10 h-10 mb-3" />
                                        <p className="text-xs font-bold">Upload jpg/png (Max 2MB)</p>
                                    </div>
                                    <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                                </label>
                            ) : (
                                <div className="relative group">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="aspect-video w-full rounded-3xl overflow-hidden border border-gray-100 shadow-inner bg-gray-50"
                                    >
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                        />
                                    </motion.div>
                                    <button
                                        type="button"
                                        onClick={() => { setImageFile(null); setImagePreview(''); }}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg hover:bg-red-600 transition opacity-0 group-hover:opacity-100"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            )}

                            <div className="flex items-center gap-3 py-2">
                                <div className="h-[1px] flex-1 bg-gray-100"></div>
                                <span className="text-[10px] font-black text-gray-300 uppercase">OR</span>
                                <div className="h-[1px] flex-1 bg-gray-100"></div>
                            </div>

                            <input
                                name="image"
                                value={formData.image}
                                onChange={handleChange}
                                placeholder="Paste Image URL instead..."
                                className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-500 focus:bg-white rounded-2xl px-6 py-3 text-sm font-bold text-gray-700 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] font-black text-xl hover:bg-indigo-700 transition shadow-2xl shadow-indigo-100 disabled:opacity-50 flex items-center justify-center gap-3"
                    >
                        {loading ? (
                            <Loader2 className="h-6 w-6 animate-spin" />
                        ) : (
                            <>
                                <Plus className="h-6 w-6" /> Save Product
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate('/admin/products')}
                        className="w-full bg-white text-gray-400 py-4 rounded-[2rem] font-bold text-sm hover:text-gray-600 transition"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AdminAddFood;
