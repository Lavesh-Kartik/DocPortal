import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import authService from '../services/authService';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine initial state based on the route
  const isRegisteringInit = location.pathname === '/register';
  const [isRightPanelActive, setIsRightPanelActive] = useState(isRegisteringInit);
  
  // Update state if location changes via browser navigation
  useEffect(() => {
    setIsRightPanelActive(location.pathname === '/register');
  }, [location.pathname]);

  // Handle panel toggle
  const togglePanel = () => {
    const newState = !isRightPanelActive;
    setIsRightPanelActive(newState);
    navigate(newState ? '/register' : '/login', { replace: true });
  };

  // Form states
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ name: '', email: '', password: '', role: 'USER' });
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    try {
      await authService.login(loginData.email, loginData.password);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    try {
      await authService.register(registerData.name, registerData.email, registerData.password, registerData.role);
      // On success, switch to login
      setIsRightPanelActive(false);
      navigate('/login', { replace: true });
      setErrorMsg(''); // Clear errors
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error registering account');
    } finally {
      setIsLoading(false);
    }
  };

  // Shared framer motion variants for smooth mobile/desktop transitions
  const overlayVariants = {
    left: { x: '0%', width: '50%', borderRadius: '0.75rem' },
    right: { x: '100%', width: '50%', borderRadius: '0.75rem' }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 relative overflow-hidden font-sans">
      {/* Background Animated Gradients */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px]" 
      />
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="absolute -bottom-32 -right-32 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px]" 
      />

      {/* Main Container - responsive standard card for mobile, sliding panel for sm+ */}
      <div className={`relative w-full max-w-4xl min-h-[600px] bg-background/40 backdrop-blur-3xl rounded-3xl shadow-2xl border border-border/50 overflow-hidden flex flex-col sm:flex-row transition-all duration-700 ${isRightPanelActive ? 'right-panel-active' : ''}`}>
        
        {/* ===================== MOBILE VIEW ===================== */}
        <div className="sm:hidden flex flex-col w-full h-full relative z-10 p-6">
          <AnimatePresence mode="wait">
            {!isRightPanelActive ? (
              <motion.div 
                key="login-mobile"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="w-full flex flex-col items-center justify-center space-y-6 flex-1"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-bold tracking-tight">Sign In</h2>
                  <p className="text-sm text-muted-foreground">Enter your credentials to access the portal</p>
                </div>
                
                {errorMsg && (
                  <div className="w-full rounded-md bg-destructive/15 p-3 text-sm text-destructive font-medium border border-destructive/20 text-center">
                    {errorMsg}
                  </div>
                )}
                
                <form onSubmit={handleLoginSubmit} className="w-full space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="m-email">Email</Label>
                    <Input id="m-email" type="email" placeholder="m@example.com" required value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} className="bg-background/50 h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="m-password">Password</Label>
                    <div className="relative flex items-center">
                      <Input id="m-password" type={showLoginPassword ? "text" : "password"} placeholder="••••••••" required value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} className="bg-background/50 pr-10 h-12 w-full" />
                      <button type="button" onClick={() => setShowLoginPassword(!showLoginPassword)} className="absolute right-3 flex items-center justify-center h-full text-muted-foreground hover:text-foreground">
                        {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-12 mt-2" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "Sign In"}
                  </Button>
                </form>
                
                <div className="mt-8 text-center text-sm pb-4">
                  <p className="text-muted-foreground mb-4">Don't have an account?</p>
                  <Button variant="outline" className="w-full rounded-full" onClick={togglePanel}>Create Account</Button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="register-mobile"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full flex flex-col items-center justify-center space-y-6 flex-1 pt-4"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-bold tracking-tight">Create Account</h2>
                  <p className="text-sm text-muted-foreground">Register for secure access</p>
                </div>
                
                {errorMsg && (
                  <div className="w-full rounded-md bg-destructive/15 p-3 text-sm text-destructive font-medium border border-destructive/20 text-center">
                    {errorMsg}
                  </div>
                )}
                
                <form onSubmit={handleRegisterSubmit} className="w-full space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="m-r-name">Full Name</Label>
                    <Input id="m-r-name" type="text" placeholder="John Doe" required value={registerData.name} onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })} className="bg-background/50 h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="m-r-email">Email</Label>
                    <Input id="m-r-email" type="email" placeholder="m@example.com" required value={registerData.email} onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })} className="bg-background/50 h-11" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="m-r-password">Password</Label>
                    <div className="relative flex items-center">
                      <Input id="m-r-password" type={showRegisterPassword ? "text" : "password"} placeholder="••••••••" required value={registerData.password} onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })} className="bg-background/50 pr-10 h-11 w-full" />
                      <button type="button" onClick={() => setShowRegisterPassword(!showRegisterPassword)} className="absolute right-3 flex items-center justify-center h-full text-muted-foreground hover:text-foreground">
                        {showRegisterPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="m-r-role">Role</Label>
                    <select id="m-r-role" className="flex h-11 w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={registerData.role} onChange={(e) => setRegisterData({ ...registerData, role: e.target.value })}>
                      <option value="USER">User (Standard Access)</option>
                      <option value="ADMIN">Admin (Sysadmin Role)</option>
                    </select>
                  </div>
                  <Button type="submit" className="w-full h-11 mt-2" disabled={isLoading}>
                    {isLoading ? <Loader2 className="animate-spin" /> : "Sign Up"}
                  </Button>
                </form>
                
                <div className="mt-6 text-center text-sm pb-4">
                  <p className="text-muted-foreground mb-4">Already have an account?</p>
                  <Button variant="outline" className="w-full rounded-full" onClick={togglePanel}>Sign In</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ===================== DESKTOP SLIDING VIEW ===================== */}
        {/* Sign In Container */}
        <div 
          className={`hidden sm:flex absolute top-0 left-0 h-full w-1/2 flex-col items-center justify-center p-12 transition-all duration-700 ease-in-out z-10 ${
            isRightPanelActive ? 'translate-x-[100%] opacity-0 pointer-events-none' : 'translate-x-0 opacity-100 z-20'
          }`}
        >
          <div className="w-full max-w-sm space-y-8">
            <div className="text-center space-y-2">
              <h2 className="text-4xl font-extrabold tracking-tight">Sign In</h2>
              <p className="text-muted-foreground">Use your account credentials to continue.</p>
            </div>
            
            {errorMsg && !isRightPanelActive && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="rounded-md bg-destructive/15 p-3 text-sm text-destructive font-medium border border-destructive/20 text-center">
                {errorMsg}
              </motion.div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div className="space-y-2">
                <Input type="email" placeholder="Email" required value={loginData.email} onChange={(e) => setLoginData({ ...loginData, email: e.target.value })} className="bg-background/60 h-12 px-4 shadow-sm" />
              </div>
              <div className="relative flex items-center">
                <Input type={showLoginPassword ? "text" : "password"} placeholder="Password" required value={loginData.password} onChange={(e) => setLoginData({ ...loginData, password: e.target.value })} className="bg-background/60 h-12 px-4 shadow-sm pr-12 w-full" />
                <button type="button" onClick={() => setShowLoginPassword(!showLoginPassword)} className="absolute right-4 flex items-center justify-center h-full text-muted-foreground hover:text-foreground transition-colors">
                  {showLoginPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <div className="flex justify-end">
                <a href="#" className="text-sm font-medium text-primary hover:underline underline-offset-4">Forgot your password?</a>
              </div>
              <Button type="submit" className="w-full h-12 text-base font-semibold shadow-lg group relative overflow-hidden" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : (
                  <span className="flex items-center">
                    Sign In <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Sign Up Container */}
        <div 
          className={`hidden sm:flex absolute top-0 left-0 h-full w-1/2 flex-col items-center justify-center p-12 transition-all duration-700 ease-in-out z-10 ${
            isRightPanelActive ? 'translate-x-[100%] opacity-100 z-20' : 'translate-x-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="w-full max-w-sm space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-4xl font-extrabold tracking-tight">Create Account</h2>
            </div>
            
            {errorMsg && isRightPanelActive && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="rounded-md bg-destructive/15 p-3 text-sm text-destructive font-medium border border-destructive/20 text-center">
                {errorMsg}
              </motion.div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <Input type="text" placeholder="Name" required value={registerData.name} onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })} className="bg-background/60 h-12 px-4 shadow-sm" />
              <Input type="email" placeholder="Email" required value={registerData.email} onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })} className="bg-background/60 h-12 px-4 shadow-sm" />
              <div className="relative flex items-center">
                <Input type={showRegisterPassword ? "text" : "password"} placeholder="Password" required value={registerData.password} onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })} className="bg-background/60 h-12 px-4 shadow-sm pr-12 w-full" />
                <button type="button" onClick={() => setShowRegisterPassword(!showRegisterPassword)} className="absolute right-4 flex items-center justify-center h-full text-muted-foreground hover:text-foreground transition-colors">
                  {showRegisterPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              <select className="flex h-12 w-full rounded-md border border-input bg-background/60 px-4 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring" value={registerData.role} onChange={(e) => setRegisterData({ ...registerData, role: e.target.value })}>
                <option value="USER">User Role</option>
                <option value="ADMIN">Admin Role</option>
              </select>
              <Button type="submit" className="w-full h-12 text-base font-semibold shadow-lg group" disabled={isLoading}>
                {isLoading ? <Loader2 className="animate-spin" /> : (
                  <span className="flex items-center">
                    Sign Up <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Overlay Container - This slides over the inactive form */}
        <div 
          className="hidden sm:block absolute top-0 left-1/2 w-1/2 h-full z-50 overflow-hidden transition-transform duration-700 ease-in-out"
          style={{ transform: isRightPanelActive ? 'translateX(-100%)' : 'translateX(0)' }}
        >
          {/* Overlay inner acts like a static background inside the moving container */}
          <div 
            className="bg-primary text-primary-foreground relative -left-[100%] h-full w-[200%] transition-transform duration-700 ease-in-out"
            style={{ transform: isRightPanelActive ? 'translateX(50%)' : 'translateX(0)' }}
          >
            {/* Overlay Left Content (Shown when registering) */}
            <div 
              className="absolute top-0 w-1/2 h-full flex flex-col items-center justify-center p-12 text-center transition-transform duration-700 ease-in-out"
              style={{ transform: isRightPanelActive ? 'translateX(0)' : 'translateX(-20%)' }}
            >
              <h2 className="text-4xl font-extrabold mb-4">Welcome Back!</h2>
              <p className="mb-8 text-primary-foreground/90 leading-relaxed max-w-[280px]">
                To keep connected with us please login with your personal info
              </p>
              <Button variant="outline" className="rounded-full px-10 h-12 bg-transparent border-primary-foreground/50 hover:bg-primary-foreground/10 text-primary-foreground text-base tracking-wide" onClick={togglePanel}>
                Sign In
              </Button>
            </div>

            {/* Overlay Right Content (Shown when logging in) */}
            <div 
              className="absolute right-0 top-0 w-1/2 h-full flex flex-col items-center justify-center p-12 text-center transition-transform duration-700 ease-in-out"
              style={{ transform: isRightPanelActive ? 'translateX(20%)' : 'translateX(0)' }}
            >
              <h2 className="text-4xl font-extrabold mb-4">Hello, Friend!</h2>
              <p className="mb-8 text-primary-foreground/90 leading-relaxed max-w-[280px]">
                Enter your personal details and start your journey with us
              </p>
              <Button variant="outline" className="rounded-full px-10 h-12 bg-transparent border-primary-foreground/50 hover:bg-primary-foreground/10 text-primary-foreground text-base tracking-wide" onClick={togglePanel}>
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
