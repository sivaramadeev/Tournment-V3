
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { User } from '../types';

interface AuthPageProps {
    onLoginSuccess: (user: User) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess }) => {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [pendingApproval, setPendingApproval] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setPendingApproval(false);
        setLoading(true);

        // Simulate network delay for realistic feel
        await new Promise(r => setTimeout(r, 800));

        try {
            let user: User;
            if (mode === 'register') {
                if (!formData.name) throw new Error("Name is required");
                user = authService.register(formData.name, formData.email, formData.password);
                
                // After registration, check if they are auto-approved (unlikely) or pending
                if (!user.isApproved) {
                    setPendingApproval(true);
                    setMode('login'); // Switch back to login screen context
                    setLoading(false);
                    return;
                }
                
                // If auto-approved (future logic), log them in
                user = authService.login(formData.email, formData.password);
            } else {
                user = authService.login(formData.email, formData.password);
            }
            onLoginSuccess(user);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
            if (errorMessage === 'ACCOUNT_PENDING') {
                setPendingApproval(true);
            } else {
                setError(errorMessage);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center">
            <div className="w-full max-w-md bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-700">
                <div className="flex border-b border-gray-700">
                    <button 
                        className={`flex-1 py-4 text-sm font-medium ${mode === 'login' ? 'bg-gray-800 text-brand-primary border-b-2 border-brand-primary' : 'bg-gray-750 text-gray-400 hover:text-white'}`}
                        onClick={() => { setMode('login'); setError(''); setPendingApproval(false); }}
                    >
                        Sign In
                    </button>
                    <button 
                        className={`flex-1 py-4 text-sm font-medium ${mode === 'register' ? 'bg-gray-800 text-brand-primary border-b-2 border-brand-primary' : 'bg-gray-750 text-gray-400 hover:text-white'}`}
                        onClick={() => { setMode('register'); setError(''); setPendingApproval(false); }}
                    >
                        Create Account
                    </button>
                </div>

                <div className="p-8">
                    <h2 className="text-2xl font-bold text-white mb-2 text-center">
                        {mode === 'login' ? 'Welcome Back' : 'Request Access'}
                    </h2>
                    <p className="text-gray-400 text-center mb-6 text-sm">
                        {mode === 'login' ? 'Access your dashboard and manage fixtures.' : 'Register to request a Tournament Manager account.'}
                    </p>

                    {pendingApproval ? (
                        <div className="bg-yellow-900/30 border border-yellow-600 rounded-lg p-6 text-center space-y-4 animate-fade-in">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100">
                                <svg className="h-6 w-6 text-yellow-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-yellow-200">Approval Pending</h3>
                            <p className="text-sm text-gray-300">
                                Your account has been created but is awaiting approval from the administrator.
                            </p>
                            <p className="text-sm text-gray-400">
                                Please contact the support team or wait for an email confirmation.
                            </p>
                            <button 
                                onClick={() => setPendingApproval(false)}
                                className="text-sm text-brand-primary hover:underline"
                            >
                                Back to Login
                            </button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {mode === 'register' && (
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={e => setFormData({...formData, name: e.target.value})}
                                        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-brand-primary focus:border-brand-primary"
                                        placeholder="John Doe"
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({...formData, email: e.target.value})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-brand-primary focus:border-brand-primary"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={e => setFormData({...formData, password: e.target.value})}
                                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:ring-brand-primary focus:border-brand-primary"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>

                            {error && <p className="text-red-400 text-sm text-center bg-red-900/20 p-2 rounded">{error}</p>}

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-2.5 px-4 bg-brand-primary hover:bg-brand-secondary text-white font-medium rounded-md shadow-lg transition-all transform hover:scale-[1.01] disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Processing...' : (mode === 'login' ? 'Sign In' : 'Request Account')}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AuthPage;