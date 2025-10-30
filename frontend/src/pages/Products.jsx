import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  Button,
  MenuItem,
  Box,
} from '@mui/material';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { productService, orderService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const productSchema = Yup.object().shape({
  product_name: Yup.string().required('Required'),
  category: Yup.string().required('Required'),
  price_per_unit: Yup.number().positive('Must be positive').required('Required'),
  quantity_available: Yup.number().positive('Must be positive').required('Required'),
  image: Yup.mixed(),
});

const Products = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getAll();
      setProducts(response.data);
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddProduct = async (values, { resetForm }) => {
    try {
      if (editProduct) {
        await productService.update(editProduct._id, values);
        toast.success('Product updated successfully');
      } else {
        await productService.add(values);
        toast.success('Product added successfully');
      }
      fetchProducts();
      setOpenDialog(false);
      setEditProduct(null);
      resetForm();
    } catch (error) {
      toast.error(editProduct ? 'Failed to update product' : 'Failed to add product');
    }
  };

  const handleEditClick = (product) => {
    setEditProduct(product);
    setOpenDialog(true);
  };

  const handleBuyProduct = async (product) => {
    try {
      if (!user || user.role !== 'Buyer') {
        toast.error('Only buyers can purchase products');
        return;
      }
      
      const orderData = {
        product: product._id,
        quantity: 1,
        total_price: product.price_per_unit,
      };

      const response = await orderService.create(orderData);
      if (response.data) {
        toast.success('Order placed successfully');
        fetchProducts();
      }
    } catch (error) {
      console.error('Order error:', error);
      toast.error(error.response?.data?.message || 'Failed to place order');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <PageHeader title="Products" />
        {user?.role === 'Farmer' && (
          <button
            onClick={() => setOpenDialog(true)}
            className="bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
          >
            <span className="material-icons">add</span>
            Add Product
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product._id} className="bg-white rounded-lg shadow-lg overflow-hidden transition-transform duration-200 hover:scale-105">
              {product.image && (
                <div className="relative h-48">
                  <img
                    className="w-full h-full object-cover"
                    src={product.image}
                    alt={product.product_name}
                  />
                </div>
              )}
              <div className="p-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{product.product_name}</h3>
                <p className="text-gray-600 mb-2">
                  Category: {product.category}
                </p>
                <p className="text-lg font-bold text-primary mb-2">
                  ${product.price_per_unit}
                </p>
                <p className="text-sm text-gray-600 mb-1">
                  Available: {product.quantity_available} units
                </p>
                <p className="text-sm text-gray-600">
                  Farmer: {product.farmer?.name}
                </p>
              </div>
              <div className="px-4 pb-4 flex justify-end space-x-2">
                {user?.role === 'Buyer' && (
                  <button
                    className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
                      product.quantity_available < 1
                        ? 'bg-gray-300 text-gray-600'
                        : 'bg-primary hover:bg-primary-dark text-white'
                    }`}
                    onClick={() => handleBuyProduct(product)}
                    disabled={product.quantity_available < 1}
                  >
                    Buy Now
                  </button>
                )}
                {user?.role === 'Farmer' && product.farmer?._id === user._id && (
                  <button 
                    className="px-4 py-2 rounded-lg bg-secondary hover:bg-secondary-dark text-white transition-colors duration-200"
                    onClick={() => handleEditClick(product)}
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog 
        open={openDialog} 
        onClose={() => setOpenDialog(false)}
        className="rounded-lg"
      >
        <DialogTitle className="bg-gray-50 border-b">
          <h2 className="text-xl font-semibold">
            {editProduct ? 'Edit Product' : 'Add New Product'}
          </h2>
        </DialogTitle>
        <Formik
          initialValues={editProduct || {
            product_name: '',
            category: '',
            price_per_unit: '',
            quantity_available: '',
            image: '',
          }}
          validationSchema={productSchema}
          onSubmit={handleAddProduct}
        >
          {({ values, errors, touched, handleChange, handleBlur }) => (
            <Form>
              <DialogContent className="space-y-4 p-4">
                <TextField
                  fullWidth
                  id="product_name"
                  name="product_name"
                  label="Product Name"
                  value={values.product_name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.product_name && Boolean(errors.product_name)}
                  helperText={touched.product_name && errors.product_name}
                  className="bg-white"
                />
                <TextField
                  fullWidth
                  id="category"
                  name="category"
                  select
                  label="Category"
                  value={values.category}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.category && Boolean(errors.category)}
                  helperText={touched.category && errors.category}
                  className="bg-white"
                >
                  <MenuItem value="Vegetables">Vegetables</MenuItem>
                  <MenuItem value="Fruits">Fruits</MenuItem>
                  <MenuItem value="Grains">Grains</MenuItem>
                  <MenuItem value="Dairy">Dairy</MenuItem>
                  <MenuItem value="Others">Others</MenuItem>
                </TextField>
                <TextField
                  fullWidth
                  id="price_per_unit"
                  name="price_per_unit"
                  label="Price per Unit"
                  type="number"
                  value={values.price_per_unit}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.price_per_unit && Boolean(errors.price_per_unit)}
                  helperText={touched.price_per_unit && errors.price_per_unit}
                  className="bg-white"
                />
                <TextField
                  fullWidth
                  id="quantity_available"
                  name="quantity_available"
                  label="Quantity Available"
                  type="number"
                  value={values.quantity_available}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  error={touched.quantity_available && Boolean(errors.quantity_available)}
                  helperText={touched.quantity_available && errors.quantity_available}
                  className="bg-white"
                />
                <Box sx={{ mt: 2 }}>
                  <input
                    accept="image/*"
                    id="image"
                    name="image"
                    type="file"
                    onChange={(event) => {
                      const file = event.currentTarget.files[0];
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        handleChange({
                          target: {
                            name: 'image',
                            value: reader.result,
                          },
                        });
                      };
                      if (file) {
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="hidden"
                  />
                  <label htmlFor="image">
                    <Button variant="outlined" component="span" className="w-full">
                      Upload Product Image
                    </Button>
                  </label>
                  {values.image && (
                    <Box sx={{ mt: 2 }}>
                      <img
                        src={values.image}
                        alt="Preview"
                        className="max-w-full max-h-48 object-contain"
                      />
                    </Box>
                  )}
                </Box>
              </DialogContent>
              <DialogActions className="bg-gray-50 border-t p-4">
                <button
                  type="button"
                  onClick={() => {
                    setOpenDialog(false);
                    setEditProduct(null);
                  }}
                  className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white transition-colors duration-200"
                >
                  {editProduct ? 'Update' : 'Add'}
                </button>
              </DialogActions>
            </Form>
          )}
        </Formik>
      </Dialog>
    </div>
  );
};

export default Products;