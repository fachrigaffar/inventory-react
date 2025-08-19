// src/Pages/Dashboard/ExpensesPage.tsx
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
import { Navigate } from 'react-router-dom';

interface Expense {
  id: number;
  customer_id: number | null;
  product_id: number;
  quantity: number;
  selling_price: number;
  date_out: string;
  customer: { name: string } | null;
  product: { name: string };
}

interface Customer {
  id: number;
  name: string;
}

interface Product {
  id: number;
  name: string;
  stock: number;
}

export default function ExpensesPage() {
  const { user, loading: authLoading } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Form state
  const [form, setForm] = useState({
    customer_id: '',
    product_id: '',
    quantity: '',
    selling_price: '',
    date_out: new Date().toISOString().split('T')[0],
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
      // Always fetch expenses and products
      const [expensesRes, productsRes] = await Promise.all([
        api.get('/expenses'),
        api.get('/products'),
      ]);

      setExpenses(expensesRes.data);
      setProducts(productsRes.data);

      // Only admins can see customers
      if (user?.role === 'admin') {
        try {
          const customersRes = await api.get('/customers');
          setCustomers(customersRes.data);
        } catch (error) {
          console.warn('Cannot load customers (permission denied)');
          setCustomers([]);
        }
      } else {
        setCustomers([]);
      }
    } catch (error) {
      alert('Failed to load data');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Wait for auth to load
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      // Redirect to login if not authenticated
      return;
    }
    fetchData();
  }, [user, authLoading]);

  // Open dialog for Add or Edit
  const openDialog = (expense?: Expense) => {
    if (expense) {
      setEditingExpense(expense);
      setForm({
        customer_id: expense.customer_id?.toString() || '',
        product_id: expense.product_id.toString(),
        quantity: expense.quantity.toString(),
        selling_price: expense.selling_price.toString(),
        date_out: expense.date_out.split('T')[0],
      });
    } else {
      setEditingExpense(null);
      setForm({
        customer_id: '',
        product_id: '',
        quantity: '',
        selling_price: '',
        date_out: new Date().toISOString().split('T')[0],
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
      customer_id: form.customer_id ? parseInt(form.customer_id) : null,
      product_id: parseInt(form.product_id),
      quantity: parseInt(form.quantity),
      selling_price: parseFloat(form.selling_price),
      date_out: form.date_out,
    };

    try {
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense.id}`, data);
        setExpenses(expenses.map(e => e.id === editingExpense.id ? { ...e, ...data } : e));
      } else {
        const res = await api.post('/expenses', data);
        setExpenses([res.data, ...expenses]);
      }
      setOpen(false);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Save failed');
    }
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this sale?')) return;

    try {
      await api.delete(`/expenses/${id}`);
      setExpenses(expenses.filter(e => e.id !== id));
    } catch (error) {
      alert('Delete failed');
    }
  };

  // Show loading while auth is loading
  if (authLoading) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="flex items-center justify-center py-10">
            <p>Loading authentication...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Customer Sales</CardTitle>
          <Button onClick={() => openDialog()}>Add Sale</Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading sales data...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {user.role === 'admin' && <TableHead>Customer</TableHead>}
                  <TableHead>Product</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Selling Price</TableHead>
                  <TableHead>Date Out</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={user.role === 'admin' ? 7 : 6} className="text-center">
                      No sales found
                    </TableCell>
                  </TableRow>
                ) : (
                  expenses.map((expense) => (
                    <TableRow key={expense.id}>
                      {user.role === 'admin' && (
                        <TableCell>{expense.customer?.name || 'Unknown'}</TableCell>
                      )}
                      <TableCell>{expense.product?.name || 'Unknown'}</TableCell>
                      <TableCell>{expense.quantity}</TableCell>
                      <TableCell>{formatIDR(expense.selling_price)}</TableCell>
                      <TableCell>{new Date(expense.date_out).toLocaleDateString('id-ID')}</TableCell>
                      <TableCell>{formatIDR(expense.selling_price * expense.quantity)}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" className="mr-2" onClick={() => openDialog(expense)}>
                          Edit
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDelete(expense.id)}>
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
            <DialogTitle>{editingExpense ? 'Edit Sale' : 'Add New Sale'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              {user.role === 'admin' && (
                <div className="grid gap-2">
                  <label htmlFor="customer_id">Customer</label>
                  <Select
                    value={form.customer_id}
                    onValueChange={(value) => handleChange('customer_id', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id.toString()}>
                          {customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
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
                        {product.name} (Stock: {product.stock})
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
                <label htmlFor="selling_price">Selling Price</label>
                <Input
                  id="selling_price"
                  type="number"
                  step="0.01"
                  value={form.selling_price}
                  onChange={(e) => handleChange('selling_price', e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="date_out">Date Out</label>
                <Input
                  id="date_out"
                  type="date"
                  value={form.date_out}
                  onChange={(e) => handleChange('date_out', e.target.value)}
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