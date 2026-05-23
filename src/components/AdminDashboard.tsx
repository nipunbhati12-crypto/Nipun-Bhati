/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Package, ClipboardList, PlusCircle, Trash, RefreshCw, Layers, CreditCard, ChevronRight, CheckCircle, Eye } from 'lucide-react';
import { Product, Order } from '../types';

interface AdminDashboardProps {
  products: Product[];
  onRefreshProducts: () => void;
  onProductClick: (product: Product) => void;
}

export default function AdminDashboard({ products, onRefreshProducts, onProductClick }: AdminDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'products' | 'orders'>('products');
  
  // Product Form states
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [formSuccess, setFormSuccess] = useState<boolean>(false);
  
  // Form fields
  const [prodForm, setProdForm] = useState({
    name: '',
    price: 95,
    originalPrice: 120,
    category: 'Tops',
    sizesStr: 'S, M, L, XL',
    colorsStr: 'Black, Cream, Beige',
    description: '',
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop',
    trending: true,
    newArrival: true
  });

  // Fetch orders when active
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/admin/orders');
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditInit = (p: Product) => {
    setEditingProduct(p);
    setProdForm({
      name: p.name,
      price: p.price,
      originalPrice: p.originalPrice || p.price,
      category: p.category,
      sizesStr: p.sizes.join(', '),
      colorsStr: p.colors.join(', '),
      description: p.description,
      image: p.image,
      trending: p.trending,
      newArrival: p.newArrival
    });
  };

  const handleResetForm = () => {
    setEditingProduct(null);
    setProdForm({
      name: '',
      price: 95,
      originalPrice: 120,
      category: 'Tops',
      sizesStr: 'S, M, L, XL',
      colorsStr: 'Black, Cream, Beige',
      description: '',
      image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=600&auto=format&fit=crop',
      trending: true,
      newArrival: true
    });
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(false);

    const payload = {
      id: editingProduct?.id || undefined,
      name: prodForm.name,
      price: Number(prodForm.price),
      originalPrice: Number(prodForm.originalPrice),
      category: prodForm.category,
      sizes: prodForm.sizesStr.split(',').map(s => s.trim()).filter(Boolean),
      colors: prodForm.colorsStr.split(',').map(c => c.trim()).filter(Boolean),
      description: prodForm.description,
      image: prodForm.image,
      trending: prodForm.trending,
      newArrival: prodForm.newArrival,
      details: ["Standard machine cold wash", "Sustainable organic cotton blends", "Crafted on low pressure looms"]
    };

    try {
      const response = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (data.success) {
        setFormSuccess(true);
        onRefreshProducts();
        handleResetForm();
        setTimeout(() => setFormSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm("Are you sure you want to dismiss this garment from catalog records?")) return;
    
    try {
      await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      onRefreshProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: string) => {
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      
      if (response.ok) {
        fetchOrders(); // Refresh order listing
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div id="admin-management-layout" className="py-12 bg-[#faf9f6] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Intro */}
        <div className="border-b border-brand-charcoal/10 pb-6 mb-8 text-left flex justify-between items-baseline flex-wrap gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-brand-charcoal tracking-tight">Admin Operation Terminal</h2>
            <p className="text-xs font-mono text-brand-bronze uppercase tracking-widest mt-1">Flagship Warehouse Ledger</p>
          </div>

          {/* Toggle buttons */}
          <div className="flex border border-brand-charcoal/10 bg-white rounded-sm">
            <button
              id="admin-tab-products"
              onClick={() => setActiveTab('products')}
              className={`flex items-center gap-1 px-4 py-2 text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                activeTab === 'products' ? 'bg-brand-charcoal text-[#faf9f6]' : 'text-brand-charcoal hover:bg-brand-charcoal/5'
              }`}
            >
              <Package size={13} />
              Stock Catalog ({products.length})
            </button>
            <button
              id="admin-tab-orders"
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-1 px-4 py-2 text-xs font-mono uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                activeTab === 'orders' ? 'bg-brand-charcoal text-[#faf9f6]' : 'text-brand-charcoal hover:bg-brand-charcoal/5'
              }`}
            >
              <ClipboardList size={13} />
              Pending Dispatches ({orders.length})
            </button>
          </div>
        </div>

        {/* tab panes */}
        {activeTab === 'products' ? (
          /* MANAGE PRODUCTS SECTION PACK */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
            
            {/* Product form editor */}
            <div className="lg:col-span-5 bg-white border border-brand-charcoal/5 rounded-sm p-6 shadow-sm">
              <span className="block text-[10px] uppercase font-mono tracking-wider text-brand-bronze font-bold mb-1">
                {editingProduct ? "MODIFY GARMENT RECORD" : "SEED NEW GARMENT SILHOUETTE"}
              </span>
              <h3 className="text-lg font-serif font-bold text-brand-charcoal mb-6">
                {editingProduct ? `Edit ${editingProduct.name}` : "Create Catalog Entry"}
              </h3>

              {formSuccess && (
                <div id="product-form-success" className="bg-green-50 border border-green-200 text-green-800 p-3 rounded-sm text-xs mb-4">
                  Successfully stored product specifications under seasonal registers!
                </div>
              )}

              <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
                <div>
                  <label id="ap-name" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Product Title</label>
                  <input
                    id="ap-name-input"
                    type="text"
                    required
                    value={prodForm.name}
                    onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                    placeholder="e.g. Ribbed Knit Turtleneck Dress"
                    className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 outline-none focus:border-brand-charcoal"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label id="ap-price" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1 font-bold">Standard Price ($)</label>
                    <input
                      id="ap-price-input"
                      type="number"
                      required
                      value={prodForm.price}
                      onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                      className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 outline-none focus:border-brand-charcoal font-mono"
                    />
                  </div>

                  <div>
                    <label id="ap-oprice" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Original Price ($)</label>
                    <input
                      id="ap-oprice-input"
                      type="number"
                      value={prodForm.originalPrice}
                      onChange={(e) => setProdForm({ ...prodForm, originalPrice: Number(e.target.value) })}
                      className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 outline-none focus:border-brand-charcoal font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label id="ap-cat" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Garment Category</label>
                    <select
                      id="ap-cat-select"
                      value={prodForm.category}
                      onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                      className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 outline-none focus:border-brand-charcoal text-xs text-[#121212]"
                    >
                      <option value="Tops">Tops / Sweaters</option>
                      <option value="Outerwear">Outerwear / Coats</option>
                      <option value="Pants">Pants / Trousers</option>
                      <option value="Dresses">Dresses / Gowns</option>
                      <option value="Shoes">Shoes / Sneakers</option>
                      <option value="Shirts">Shirts / Linen</option>
                    </select>
                  </div>

                  <div>
                    <label id="ap-new" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Mark Capsule status</label>
                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      <label className="flex items-center gap-1">
                        <input
                          id="ap-trending-check"
                          type="checkbox"
                          checked={prodForm.trending}
                          onChange={(e) => setProdForm({ ...prodForm, trending: e.target.checked })}
                          className="accent-brand-charcoal"
                        />
                        <span>Trending</span>
                      </label>

                      <label className="flex items-center gap-1">
                        <input
                          id="ap-new-check"
                          type="checkbox"
                          checked={prodForm.newArrival}
                          onChange={(e) => setProdForm({ ...prodForm, newArrival: e.target.checked })}
                          className="accent-brand-charcoal"
                        />
                        <span>New In</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label id="ap-sizes" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Sizes (Comma separated)</label>
                    <input
                      id="ap-sizes-input"
                      type="text"
                      required
                      value={prodForm.sizesStr}
                      onChange={(e) => setProdForm({ ...prodForm, sizesStr: e.target.value })}
                      className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 outline-none focus:border-brand-charcoal"
                    />
                  </div>

                  <div>
                    <label id="ap-colors" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Colors (Comma separated)</label>
                    <input
                      id="ap-colors-input"
                      type="text"
                      required
                      value={prodForm.colorsStr}
                      onChange={(e) => setProdForm({ ...prodForm, colorsStr: e.target.value })}
                      className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 outline-none focus:border-brand-charcoal"
                    />
                  </div>
                </div>

                <div>
                  <label id="ap-image" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1 font-bold">Unsplash Fashion Image URL</label>
                  <input
                    id="ap-image-input"
                    type="text"
                    required
                    value={prodForm.image}
                    onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                    className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 text-[10px] outline-none focus:border-brand-charcoal font-mono"
                  />
                </div>

                <div>
                  <label id="ap-desc" className="block text-[10px] uppercase font-mono font-semibold text-brand-charcoal/50 mb-1">Garment Narrative Description</label>
                  <textarea
                    id="ap-desc-input"
                    rows={3}
                    required
                    value={prodForm.description}
                    onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                    className="w-full bg-[#faf9f6] border border-brand-charcoal/10 rounded-sm p-2.5 outline-none focus:border-brand-charcoal leading-relaxed"
                  />
                </div>

                {/* Submits row */}
                <div className="flex gap-2.5 pt-2">
                  <button
                    id="ap-submit-form"
                    type="submit"
                    className="flex-1 py-3 bg-brand-charcoal hover:bg-black text-[#faf9f6] uppercase tracking-[0.15em] font-bold rounded-sm text-center cursor-pointer shadow-md"
                  >
                    {editingProduct ? "Update Record Details" : "Publish Stock Entry"}
                  </button>

                  {editingProduct && (
                    <button
                      id="ap-cancel-edit"
                      onClick={handleResetForm}
                      type="button"
                      className="px-4 py-3 border border-brand-charcoal/15 text-[#121212] font-semibold uppercase tracking-wider rounded-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Product stock ledger lists table */}
            <div className="lg:col-span-7 bg-white border border-brand-charcoal/5 rounded-sm p-6 shadow-sm overflow-hidden">
              <h3 className="text-xs uppercase font-mono tracking-widest text-[#121212]/40 mb-4 font-bold">
                STORE RECOLLECTION LEDGER ({products.length})
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-brand-charcoal/10 text-[10px] font-mono text-brand-charcoal/45 uppercase">
                      <th className="pb-2">Preview</th>
                      <th className="pb-2">Product Details</th>
                      <th className="pb-2">Price Index</th>
                      <th className="pb-2 text-right">Records Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-charcoal/5">
                    {products.map((p) => (
                      <tr id={`list-p-${p.id}`} key={p.id}>
                        <td className="py-2.5">
                          <img
                            src={p.image}
                            alt=""
                            onClick={() => onProductClick(p)}
                            className="w-10 h-14 object-cover font-sans bg-brand-sand rounded cursor-pointer"
                          />
                        </td>
                        <td className="py-2.5">
                          <button
                            id={`quick-check-${p.id}`}
                            onClick={() => onProductClick(p)}
                            className="font-serif font-bold text-brand-charcoal hover:text-brand-bronze cursor-pointer text-left truncate max-w-[200px]"
                          >
                            {p.name}
                          </button>
                          <span className="block text-[10px] font-mono text-brand-charcoal/40 mt-0.5 uppercase">{p.category}</span>
                        </td>
                        <td className="py-2.5 font-mono font-bold text-brand-charcoal">
                          ${p.price}
                        </td>
                        <td className="py-2.5 text-right space-x-1.5">
                          <button
                            id={`ap-edit-${p.id}`}
                            onClick={() => handleEditInit(p)}
                            className="px-2.5 py-1 text-[10px] font-mono uppercase bg-brand-sand text-brand-bronze rounded hover:bg-brand-beige/30"
                          >
                            Edit
                          </button>
                          <button
                            id={`ap-del-${p.id}`}
                            onClick={() => handleDeleteProduct(p.id)}
                            className="p-1 px-1.5 text-[10px] uppercase font-mono text-red-500 rounded hover:bg-red-50"
                            title="Discard"
                          >
                            <Trash size={12} className="inline mr-1" />
                            Purge
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        ) : (
          /* MANAGING PENDING ORDERS DISPATCH TABLE */
          <div id="admin-orders-pane" className="bg-white border border-brand-charcoal/5 rounded-sm p-6 shadow-sm overflow-hidden text-left animate-fadeIn">
            <h3 className="text-xs uppercase font-mono tracking-widest text-[#121212]/40 mb-6 font-bold">
              PENDING SHIPPING DISPATCH LIST ({orders.length})
            </h3>

            {orders.length === 0 ? (
              <p className="text-center text-xs text-[#121212]/45 py-20 italic">No checkout records received yet on the flagship warehouse.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-brand-charcoal/10 text-[10px] font-mono text-brand-charcoal/45 uppercase">
                      <th className="pb-3">Order Code</th>
                      <th className="pb-3">Recipient Customer</th>
                      <th className="pb-3">Purchase Overview</th>
                      <th className="pb-3">Postal Status</th>
                      <th className="pb-3 text-right">Dispatches Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-charcoal/5">
                    {orders.map((order) => (
                      <tr id={`list-order-${order.id}`} key={order.id}>
                        <td className="py-4">
                          <span className="font-mono font-bold text-brand-charcoal">{order.id}</span>
                          <span className="block text-[10px] text-brand-charcoal/40 font-mono mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="py-4 font-sans text-brand-charcoal">
                          <span className="font-bold block">{order.customerName}</span>
                          <span className="text-[10px] text-brand-charcoal/50 font-mono">{order.email}</span>
                        </td>
                        <td className="py-4 text-xs font-mono text-brand-charcoal/70">
                          <div className="max-w-[200px] truncate">
                            {order.items.map(item => `${item.quantity}x ${item.selectedSize}`).join(', ')}
                          </div>
                          <span className="block mt-1 font-bold text-brand-charcoal">${order.total} total</span>
                        </td>
                        <td className="py-4">
                          <span
                            className={`px-2 py-1 rounded text-[9px] uppercase font-mono font-bold ${
                              order.status === 'delivered' 
                                ? 'bg-green-100 text-green-800' 
                                : order.status === 'shipped' 
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-yellow-105 text-yellow-850'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <select
                            id={`status-change-${order.id}`}
                            value={order.status}
                            aria-label={`Update status for order ${order.id}`}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                            className="bg-[#faf9f6] text-[10px] font-mono uppercase font-bold border border-brand-charcoal/10 rounded p-1"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
