import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/Hooks/UseAuth';
import api from '../../Utils/axios';

interface Incoming {
  id: number;
  supplier_id: number;
  product_id: number;
  quantity: number;
  purchase_price: number;
  date_in: string;
  supplier: { name: string };
  product: { name: string };
}

interface Supplier {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
}

export default function IncomingPage() {
  useAuth();
  const [incoming, setIncoming] = useState<Incoming[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingIncoming, setEditingIncoming] = useState<Incoming | null>(null);

  // Form state
  const [form, setForm] = useState({
    supplier_id: '',
    product_id: '',
    quantity: '',
    purchase_price: '',
    date_in: new Date().toISOString().split('T')[0],
  });

  // Format IDR
  const formatIDR = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  // Fetch data
  const fetchData = async () => {
    try {
      const [incomingRes, suppliersRes] = await Promise.all([
        api.get('/incoming'),
        api.get('/products')
      ]);
      
      setIncoming(incomingRes.data);
      setSuppliers(suppliersRes.data);
    } catch (error) {
        alert('Failed to load data');
        console.error('Error fetching data:', error);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Open dialog for Add or Edit
  const openDialog = (item?: Incoming) => {
    if (item) {
      setEditingIncoming(item);
      setForm({
        supplier_id: item.supplier_id.toString(),
        product_id: item.product_id.toString(),
        quantity: item.quantity.toString(),
        purchase_price: item.purchase_price.toString(),
        date_in: item.date_in.split('T')[0],
      });
    } else {
      setEditingIncoming(null);
      setForm({
        supplier_id: '',
        product_id: '',
        quantity: '',
        purchase_price: '',
        date_in: new Date().toISOString().split('T')[0],
      });
    }
    setOpen(true);
  };

  // Handle input change
  const handleChange = (name: string, value: string) => {
    setForm({ ...form, [name]: value });
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      supplier_id: parseInt(form.supplier_id),
      product_id: parseInt(form.product_id),
      quantity: parseInt(form.quantity),
      purchase_price: parseFloat(form.purchase_price),
      date_in: form.date_in,
    };

    try {
      if (editingIncoming) {
        await api.put(`/incoming/${editingIncoming.id}`, data);
        setIncoming(incoming.map(i => i.id === editingIncoming.id ? { ...i, ...data } : i));
      } else {
        const res = await api.post('/incoming', data);
        setIncoming([res.data, ...incoming]);
      }
      setOpen(false);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Save failed');
    }
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this incoming item?')) return;

    try {
      await api.delete(`/incoming/${id}`);
      setIncoming(incoming.filter(i => i.id !== id));
    } catch (error) {
      alert('Delete failed');
    }
  };

  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Incoming Items</CardTitle>
          <Button onClick={() => openDialog()}>Add Incoming</Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Purchase Price</TableHead>
                  <TableHead>Date In</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incoming.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center">No incoming items found</TableCell>
                  </TableRow>
                ) : (
                  incoming.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.supplier?.name || 'Unknown'}</TableCell>
                      <TableCell>{item.product?.name || 'Unknown'}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>{formatIDR(item.purchase_price)}</TableCell>
                      <TableCell>{new Date(item.date_in).toLocaleDateString('id-ID')}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" className="mr-2" onClick={() => openDialog(item)}>
                          Edit
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(item.id)}>
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingIncoming ? 'Edit Incoming' : 'Add New Incoming'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor="supplier_id">Supplier</label>
                <Select
                  value={form.supplier_id}
                  onValueChange={(value) => handleChange('supplier_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id.toString()}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label htmlFor="product_id">Product</label>
                <Select
                  value={form.product_id}
                  onValueChange={(value) => handleChange('product_id', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem key={product.id} value={product.id.toString()}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <label htmlFor="quantity">Quantity</label>
                <Input
                  id="quantity"
                  type="number"
                  value={form.quantity}
                  onChange={(e) => handleChange('quantity', e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="purchase_price">Purchase Price</label>
                <Input
                  id="purchase_price"
                  type="number"
                  step="0.01"
                  value={form.purchase_price}
                  onChange={(e) => handleChange('purchase_price', e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="date_in">Date In</label>
                <Input
                  id="date_in"
                  type="date"
                  value={form.date_in}
                  onChange={(e) => handleChange('date_in', e.target.value)}
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}