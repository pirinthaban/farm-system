import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Formik, Form } from 'formik';
import * as Yup from 'yup';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Link,
  Stepper,
  Step,
  StepLabel,
  Card,
  CardContent,
  InputAdornment,
  IconButton,
  Grid,
  Fade,
  Slide,
} from '@mui/material';
import {
  Person,
  Email,
  Phone,
  Home,
  Lock,
  Visibility,
  VisibilityOff,
  Agriculture,
  ArrowBack,
  ArrowForward,
  CheckCircle,
} from '@mui/icons-material';
import RoleSelection from '../components/RoleSelection';
import { toast } from 'react-toastify';
import { authService } from '../services/api';

const registerSchema = Yup.object().shape({
  name: Yup.string().required('Required'),
  email: Yup.string().email('Invalid email').required('Required'),
  phone: Yup.string().required('Required'),
  address: Yup.string().required('Required'),
  role: Yup.string().required('Required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Required'),
});

const steps = ['Choose Role', 'Personal Information', 'Account Security', 'Review'];

const Register = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      await authService.register(values);
      toast.success('Registration successful! Please login.');
      navigate('/login');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = (values) => {
    if (activeStep === 0 && values.role) {
      setActiveStep(1);
    } else if (activeStep === 1 && values.name && values.email && values.phone && values.address) {
      setActiveStep(2);
    } else if (activeStep === 2 && values.password && values.confirmPassword) {
      setActiveStep(3);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-8">
      <Container maxWidth="md">
        <Card 
          elevation={24}
          sx={{
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }}
        >
          <CardContent sx={{ p: 4 }}>
            {/* Header */}
            <Box textAlign="center" mb={4}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                  boxShadow: '0 8px 32px rgba(16, 185, 129, 0.3)',
                }}
              >
                <Agriculture sx={{ fontSize: 40, color: 'white' }} />
              </Box>
              <Typography variant="h4" fontWeight="bold" color="primary" mb={1}>
                Join Farm System
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Create your account and start your farming journey
              </Typography>
            </Box>

            {/* Stepper */}
            <Stepper 
              activeStep={activeStep} 
              sx={{ 
                mt: 4, 
                mb: 4,
                '& .MuiStepLabel-root .Mui-completed': {
                  color: 'success.main',
                },
                '& .MuiStepLabel-root .Mui-active': {
                  color: 'primary.main',
                },
              }}
            >
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel
                    StepIconComponent={({ active, completed }) => (
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: completed 
                            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                            : active
                            ? 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)'
                            : '#e5e7eb',
                          color: completed || active ? 'white' : '#6b7280',
                          fontSize: '0.875rem',
                          fontWeight: 600,
                          boxShadow: completed || active ? '0 4px 12px rgba(0, 0, 0, 0.2)' : 'none',
                        }}
                      >
                        {completed ? <CheckCircle sx={{ fontSize: 20 }} /> : index + 1}
                      </Box>
                    )}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>

            <Formik
              initialValues={{
                name: '',
                email: '',
                phone: '',
                address: '',
                role: '',
                password: '',
                confirmPassword: '',
              }}
              validationSchema={registerSchema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting, errors, touched, handleChange, handleBlur, values, setFieldValue }) => (
                <Form>
                  {/* Step 0: Role Selection */}
                  {activeStep === 0 && (
                    <Fade in={activeStep === 0} timeout={500}>
                      <Box>
                        <Typography variant="h6" textAlign="center" mb={3} color="text.secondary">
                          What describes you best?
                        </Typography>
                        <RoleSelection
                          selectedRole={values.role}
                          onRoleSelect={(role) => {
                            setFieldValue('role', role);
                          }}
                        />
                      </Box>
                    </Fade>
                  )}

                  {/* Step 1: Personal Information */}
                  {activeStep === 1 && (
                    <Slide direction="left" in={activeStep === 1} timeout={500}>
                      <Box>
                        <Typography variant="h6" textAlign="center" mb={3} color="text.secondary">
                          Tell us about yourself
                        </Typography>
                        <Grid container spacing={3}>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              fullWidth
                              id="name"
                              name="name"
                              label="Full Name"
                              value={values.name}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.name && Boolean(errors.name)}
                              helperText={touched.name && errors.name}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <Person color="action" />
                                  </InputAdornment>
                                ),
                              }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              fullWidth
                              id="email"
                              name="email"
                              label="Email Address"
                              type="email"
                              value={values.email}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.email && Boolean(errors.email)}
                              helperText={touched.email && errors.email}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <Email color="action" />
                                  </InputAdornment>
                                ),
                              }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              fullWidth
                              id="phone"
                              name="phone"
                              label="Phone Number"
                              value={values.phone}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.phone && Boolean(errors.phone)}
                              helperText={touched.phone && errors.phone}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <Phone color="action" />
                                  </InputAdornment>
                                ),
                              }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              fullWidth
                              id="address"
                              name="address"
                              label="Address"
                              value={values.address}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.address && Boolean(errors.address)}
                              helperText={touched.address && errors.address}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <Home color="action" />
                                  </InputAdornment>
                                ),
                              }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    </Slide>
                  )}

                  {/* Step 2: Account Security */}
                  {activeStep === 2 && (
                    <Slide direction="left" in={activeStep === 2} timeout={500}>
                      <Box>
                        <Typography variant="h6" textAlign="center" mb={3} color="text.secondary">
                          Secure your account
                        </Typography>
                        <Grid container spacing={3} justifyContent="center">
                          <Grid item xs={12} sm={8}>
                            <TextField
                              fullWidth
                              id="password"
                              name="password"
                              label="Password"
                              type={showPassword ? 'text' : 'password'}
                              value={values.password}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.password && Boolean(errors.password)}
                              helperText={touched.password && errors.password}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <Lock color="action" />
                                  </InputAdornment>
                                ),
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      onClick={() => setShowPassword(!showPassword)}
                                      edge="end"
                                    >
                                      {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                              sx={{ 
                                mb: 2,
                                '& .MuiOutlinedInput-root': { borderRadius: 2 }
                              }}
                            />
                            <TextField
                              fullWidth
                              id="confirmPassword"
                              name="confirmPassword"
                              label="Confirm Password"
                              type={showConfirmPassword ? 'text' : 'password'}
                              value={values.confirmPassword}
                              onChange={handleChange}
                              onBlur={handleBlur}
                              error={touched.confirmPassword && Boolean(errors.confirmPassword)}
                              helperText={touched.confirmPassword && errors.confirmPassword}
                              InputProps={{
                                startAdornment: (
                                  <InputAdornment position="start">
                                    <Lock color="action" />
                                  </InputAdornment>
                                ),
                                endAdornment: (
                                  <InputAdornment position="end">
                                    <IconButton
                                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                      edge="end"
                                    >
                                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                            />
                          </Grid>
                        </Grid>
                      </Box>
                    </Slide>
                  )}

                  {/* Step 3: Review */}
                  {activeStep === 3 && (
                    <Slide direction="left" in={activeStep === 3} timeout={500}>
                      <Box>
                        <Typography variant="h6" textAlign="center" mb={3} color="text.secondary">
                          Review your information
                        </Typography>
                        <Card variant="outlined" sx={{ borderRadius: 2, mb: 3 }}>
                          <CardContent>
                            <Grid container spacing={2}>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Role</Typography>
                                <Typography variant="body1" fontWeight={600} color="primary">{values.role}</Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                                <Typography variant="body1">{values.name}</Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                                <Typography variant="body1">{values.email}</Typography>
                              </Grid>
                              <Grid item xs={12} sm={6}>
                                <Typography variant="subtitle2" color="text.secondary">Phone</Typography>
                                <Typography variant="body1">{values.phone}</Typography>
                              </Grid>
                              <Grid item xs={12}>
                                <Typography variant="subtitle2" color="text.secondary">Address</Typography>
                                <Typography variant="body1">{values.address}</Typography>
                              </Grid>
                            </Grid>
                          </CardContent>
                        </Card>
                      </Box>
                    </Slide>
                  )}

                  {/* Navigation Buttons */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, mb: 2 }}>
                    <Button
                      variant="outlined"
                      onClick={() => setActiveStep(Math.max(0, activeStep - 1))}
                      startIcon={<ArrowBack />}
                      sx={{
                        borderRadius: 2,
                        visibility: activeStep === 0 ? 'hidden' : 'visible',
                      }}
                    >
                      Back
                    </Button>
                    
                    {activeStep < 3 ? (
                      <Button
                        variant="contained"
                        onClick={() => handleNext(values)}
                        endIcon={<ArrowForward />}
                        sx={{
                          borderRadius: 2,
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 8px 25px rgba(16, 185, 129, 0.3)',
                          },
                          transition: 'all 0.3s ease',
                        }}
                        disabled={
                          (activeStep === 0 && !values.role) ||
                          (activeStep === 1 && (!values.name || !values.email || !values.phone || !values.address)) ||
                          (activeStep === 2 && (!values.password || !values.confirmPassword || errors.password || errors.confirmPassword))
                        }
                      >
                        Next
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={isSubmitting}
                        sx={{
                          borderRadius: 2,
                          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                          '&:hover': {
                            background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
                            transform: 'translateY(-2px)',
                            boxShadow: '0 8px 25px rgba(16, 185, 129, 0.3)',
                          },
                          transition: 'all 0.3s ease',
                          px: 4,
                        }}
                      >
                        {isSubmitting ? 'Creating Account...' : 'Complete Registration'}
                      </Button>
                    )}
                  </Box>

                  <Box sx={{ textAlign: 'center', mt: 3 }}>
                    <Typography variant="body2" color="text.secondary">
                      Already have an account?{' '}
                      <Link
                        component="button"
                        type="button"
                        onClick={() => navigate('/login')}
                        sx={{
                          color: 'primary.main',
                          fontWeight: 600,
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline',
                          },
                        }}
                      >
                        Sign in here
                      </Link>
                    </Typography>
                  </Box>
                </Form>
              )}
            </Formik>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
};

export default Register;