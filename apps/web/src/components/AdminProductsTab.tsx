'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Minus, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import {
  createProductApi,
  deleteProductApi,
  fetchProducts,
  updateProductApi,
} from '@/lib/api';
import { Category, Gender, Product, StoreSection } from '@/lib/types';
import { useStore } from '@/store/useStore';

const CATEGORIES: Category[] = ['Jeans', 'Shirts', 'T-Shirts', 'Jackets'];
const GENDERS: Gender[] = ['Men', 'Women'];

const INDIAN_SIZES_BY_CATEGORY: Record<Category, string[]> = {
  Jeans: ['28', '30', '32', '34', '36', '38', '40', '42', '44', '46', '48', '50', '52'],
  Shirts: [
    '38 (S)',
    '39 (M)',
    '40 (L)',
    '42 (XL)',
    '44 (2XL)',
    '46 (3XL)',
    '48 (4XL)',
    '50 (5XL)',
    '52 (6XL)',
  ],
  'T-Shirts': ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL'],
  Jackets: [
    'S (38)',
    'M (40)',
    'L (42)',
    'XL (44)',
    '2XL (46)',
    '3XL (48)',
    '4XL (50)',
    '5XL (52)',
    '6XL (54)',
  ],
};

const EMPTY_FORM = {
  section: 'shop' as StoreSection,
  gender: 'Men' as Gender,
  category: 'Shirts' as Category,
  brand: 'AskFits',
  name: '',
  price: '',
  mrp: '',
  stock: '5',
  sizes: ['44 (2XL)', '46 (3XL)', '48 (4XL)', '50 (5XL)'] as string[],
  colors: 'Black',
  imageUrl: '',
  sizeChart: '',
  condition: '',
  fitNote: '',
  description: '',
};

export function AdminProductsTab() {
  const queryClient = useQueryClient();
  const authToken = useStore((s) => s.authToken);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [sizeDropdownOpen, setSizeDropdownOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const availableSizes = INDIAN_SIZES_BY_CATEGORY[form.category];

  const openAddForm = () => {
    if (showForm && !editingId) {
      setShowForm(false);
      return;
    }
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setSizeDropdownOpen(false);
    setShowForm(true);
  };

  const openEditForm = (p: Product) => {
    setEditingId(p.id);
    setForm({
      section: p.section,
      gender: p.gender,
      category: (CATEGORIES.includes(p.category as Category)
        ? p.category
        : 'Shirts') as Category,
      brand: p.brand,
      name: p.name,
      price: String(p.price),
      mrp: String(p.mrp),
      stock: String(p.stock ?? (p.inStock ? 1 : 0)),
      sizes: p.sizes,
      colors: (p.colors || []).join(', '),
      imageUrl: p.images[0] || '',
      sizeChart: p.sizeChart || '',
      condition: p.condition || '',
      fitNote: p.fitNote || '',
      description: p.description || '',
    });
    setError('');
    setSizeDropdownOpen(false);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryChange = (nextCategory: Category) => {
    const nextList = INDIAN_SIZES_BY_CATEGORY[nextCategory];
    const defaultSizes =
      form.section === 'thrift' ? [nextList[0]] : nextList.slice(4, 8);
    setForm({
      ...form,
      category: nextCategory,
      sizes: defaultSizes.length > 0 ? defaultSizes : [nextList[0]],
    });
  };

  const handleSectionChange = (sec: StoreSection) => {
    const list = INDIAN_SIZES_BY_CATEGORY[form.category];
    setForm({
      ...form,
      section: sec,
      stock: sec === 'thrift' ? '1' : form.stock,
      sizes: sec === 'thrift' ? [form.sizes[0] || list[0]] : form.sizes,
    });
  };

  const toggleSizeOption = (size: string) => {
    if (form.section === 'thrift') {
      setForm({ ...form, sizes: [size] });
      setSizeDropdownOpen(false);
      return;
    }
    const exists = form.sizes.includes(size);
    const next = exists
      ? form.sizes.filter((s) => s !== size)
      : [...form.sizes, size];
    setForm({ ...form, sizes: next });
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'imageUrl' | 'sizeChart'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, [field]: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => fetchProducts(),
  });

  const invalidateAll = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin-products'] });
    await queryClient.invalidateQueries({ queryKey: ['admin-products-report'] });
    await queryClient.invalidateQueries({ queryKey: ['home-products'] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price || !form.imageUrl.trim()) {
      setError('Name, price, and product image are required.');
      return;
    }
    if (form.sizes.length === 0) {
      setError('Please select at least one size.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const stockVal =
        form.section === 'thrift'
          ? Math.min(1, Math.max(0, Number(form.stock) || 1))
          : Math.max(0, Number(form.stock) || 0);

      const payload: Partial<Product> = {
        section: form.section,
        gender: form.gender,
        category: form.category,
        brand: form.brand.trim() || 'AskFits',
        name: form.name.trim(),
        price: Number(form.price),
        mrp: Number(form.mrp) || Number(form.price),
        stock: stockVal,
        sizes: form.sizes,
        colors: form.colors
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean),
        images: [form.imageUrl.trim()],
        sizeChart: form.sizeChart.trim() || undefined,
        condition:
          form.section === 'thrift'
            ? form.condition.trim() || 'Mint • Authenticated'
            : undefined,
        fitNote: form.fitNote.trim() || undefined,
        description: form.description.trim(),
        inStock: stockVal > 0,
      };

      if (editingId) {
        await updateProductApi(editingId, payload, authToken);
      } else {
        await createProductApi(payload, authToken);
      }

      await invalidateAll();
      setShowForm(false);
      setEditingId(null);
      setSizeDropdownOpen(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError((err as Error).message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const adjustStock = async (p: Product, delta: number) => {
    const nextStock = Math.max(0, (p.stock ?? (p.inStock ? 1 : 0)) + delta);
    await updateProductApi(
      p.id,
      { stock: nextStock, inStock: nextStock > 0 },
      authToken
    );
    await invalidateAll();
  };

  const toggleStock = async (p: Product) => {
    const nextInStock = !p.inStock;
    const nextStock = nextInStock ? Math.max(1, p.stock ?? 1) : 0;
    await updateProductApi(
      p.id,
      { inStock: nextInStock, stock: nextStock },
      authToken
    );
    await invalidateAll();
  };

  const handleDelete = async (p: Product) => {
    await deleteProductApi(p.id, authToken);
    await invalidateAll();
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-extrabold tracking-wider text-[#111114] uppercase">
            Inventory Management ({products.length} SKUs)
          </h2>
          <p className="text-xs text-[#696B79]">
            Add, edit, or adjust live stock counts across Design Fashion &amp; Thrift
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111114] px-4 py-2 text-xs font-extrabold tracking-wider text-white uppercase hover:bg-[#282C3F]"
        >
          <Plus className="h-4 w-4" />
          {showForm && !editingId ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-xl border border-[#EAE6DF] bg-[#FAF9F7] p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#111114]">
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="text-xs font-bold text-[#696B79] hover:text-[#111114]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {error && (
            <p className="mb-3 rounded bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={form.section}
              onChange={(e) => handleSectionChange(e.target.value as StoreSection)}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs font-bold"
            >
              <option value="shop">Design Fashion</option>
              <option value="thrift">Thrift Store (1-of-1)</option>
            </select>
            <select
              value={form.gender}
              onChange={(e) =>
                setForm({ ...form, gender: e.target.value as Gender })
              }
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs font-bold"
            >
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              value={form.category}
              onChange={(e) => handleCategoryChange(e.target.value as Category)}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs font-bold"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Brand *"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Product Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="sm:col-span-2 rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
            />

            <input
              type="number"
              placeholder="Selling Price (₹) *"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="MRP (₹)"
              value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0}
              disabled={form.section === 'thrift'}
              placeholder="Stock Qty"
              value={form.section === 'thrift' ? '1' : form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs disabled:bg-[#F5F4F1]"
            />

            {/* Category-Aware Indian Sizes Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSizeDropdownOpen(!sizeDropdownOpen)}
                className="flex w-full items-center justify-between rounded border border-[#D4D5D9] bg-white px-3 py-2 text-left text-xs font-bold text-[#111114]"
              >
                <span className="truncate">
                  {form.sizes.length > 0
                    ? `Sizes (${form.category}): ${form.sizes.join(', ')}`
                    : `Select ${form.category} Sizes`}
                </span>
                <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-[#696B79]" />
              </button>

              {sizeDropdownOpen && (
                <div className="absolute left-0 right-0 top-10 z-30 max-h-56 overflow-y-auto rounded-lg border border-[#D4D5D9] bg-white p-2 shadow-lg">
                  <p className="mb-1.5 px-2 text-[10px] font-bold uppercase text-[#7E818C]">
                    Indian {form.category} Sizes{' '}
                    {form.section === 'thrift' ? '(Pick 1)' : '(Multi-select)'}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {availableSizes.map((sz) => {
                      const checked = form.sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => toggleSizeOption(sz)}
                          className={`flex items-center justify-between rounded px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                            checked
                              ? 'bg-[#111114] text-white'
                              : 'hover:bg-[#F5F4F1] text-[#111114]'
                          }`}
                        >
                          <span>{sz}</span>
                          {checked && <span className="text-[10px]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Product Image URL or File Upload */}
            <div className="sm:col-span-2 flex gap-2">
              <input
                type="text"
                placeholder="Product Image URL (https://...) *"
                value={
                  form.imageUrl.startsWith('data:')
                    ? 'Uploaded Product Image ✓'
                    : form.imageUrl
                }
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="flex-1 rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#111114] bg-white px-3 py-2 text-xs font-bold text-[#111114] hover:bg-[#F5F4F1]">
                <Upload className="h-3.5 w-3.5" />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'imageUrl')}
                  className="hidden"
                />
              </label>
            </div>

            {/* Attach Size Chart (Image URL or Upload) */}
            <div className="sm:col-span-2 flex gap-2">
              <input
                type="text"
                placeholder="Attach Size Chart Image URL (optional)"
                value={
                  form.sizeChart.startsWith('data:')
                    ? 'Uploaded Size Chart Image ✓'
                    : form.sizeChart
                }
                onChange={(e) => setForm({ ...form, sizeChart: e.target.value })}
                className="flex-1 rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#111114] bg-white px-3 py-2 text-xs font-bold text-[#111114] hover:bg-[#F5F4F1]">
                <Upload className="h-3.5 w-3.5" />
                Upload Chart
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'sizeChart')}
                  className="hidden"
                />
              </label>
            </div>

            <input
              type="text"
              placeholder="Fit Note (e.g. Chest 56 in)"
              value={form.fitNote}
              onChange={(e) => setForm({ ...form, fitNote: e.target.value })}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
            />

            <input
              type="text"
              placeholder="Colors (comma-separated)"
              value={form.colors}
              onChange={(e) => setForm({ ...form, colors: e.target.value })}
              className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
            />

            {form.section === 'thrift' && (
              <input
                type="text"
                placeholder="Condition (e.g. Mint • Authenticated)"
                value={form.condition}
                onChange={(e) => setForm({ ...form, condition: e.target.value })}
                className="rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
              />
            )}

            <textarea
              rows={2}
              placeholder="Product Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="sm:col-span-3 rounded border border-[#D4D5D9] bg-white px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-4 rounded-full bg-[#111114] px-6 py-2 text-xs font-extrabold tracking-wider text-white uppercase disabled:opacity-60"
          >
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Product'
                : 'Save Product'}
          </button>
        </form>
      )}

      {isLoading ? (
        <p className="py-10 text-center text-xs text-[#7E818C]">
          Loading inventory...
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[#EAE6DF] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9F7] text-[11px] font-bold uppercase text-[#535766]">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Section</th>
                <th className="px-4 py-3">Gender / Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Units Left</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F2]">
              {products.map((p) => {
                const qty = p.stock ?? (p.inStock ? 1 : 0);
                return (
                  <tr key={p.id} className="hover:bg-[#FAF9F7]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-10 w-8 rounded object-cover"
                        />
                        <div>
                          <p className="font-bold text-[#111114]">{p.name}</p>
                          <p className="text-[11px] text-[#7E818C]">
                            {p.brand} • Sizes: {p.sizes.join(', ')}
                            {p.sizeChart ? ' • Chart Attached' : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold uppercase">
                      {p.section === 'thrift' ? 'Thrift' : 'Design'}
                    </td>
                    <td className="px-4 py-3">
                      {p.gender} • {p.category}
                    </td>
                    <td className="px-4 py-3 font-bold">
                      ₹{p.price.toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="inline-flex items-center gap-1.5">
                        {p.section !== 'thrift' && (
                          <button
                            type="button"
                            onClick={() => adjustStock(p, -1)}
                            className="rounded border border-[#D4D5D9] p-1 hover:bg-[#F5F4F1]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                        )}
                        <span className="min-w-5 text-center font-extrabold">
                          {qty}
                        </span>
                        {p.section !== 'thrift' && (
                          <button
                            type="button"
                            onClick={() => adjustStock(p, 1)}
                            className="rounded border border-[#D4D5D9] p-1 hover:bg-[#F5F4F1]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStock(p)}
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          p.inStock && qty > 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {p.inStock && qty > 0 ? 'In Stock' : 'Sold Out'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditForm(p)}
                          className="rounded p-1.5 text-[#535766] hover:bg-[#F5F4F1] hover:text-[#111114]"
                          title="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="rounded p-1.5 text-[#7E818C] hover:bg-rose-50 hover:text-rose-600"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
