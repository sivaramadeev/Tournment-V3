
import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { authService } from '../services/authService';
import { CheckCircleIcon } from './icons';

const SuperAdminDashboard: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = () => {
        const allUsers = authService.getUsers();
        // Filter out the super admin themselves from the list to prevent self-lockout
        setUsers(allUsers.filter(u => u.role !== 'superadmin'));
    };

    const handleApprovalToggle = (userId: string, currentStatus: boolean) => {
        authService.toggleUserApproval(userId, !currentStatus);
        loadUsers(); // Refresh list
    };

    return (
        <div className="space-y-8">
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-white">SaaS User Management</h1>
                        <p className="text-gray-400">Approve or revoke access for tournament organizers.</p>
                    </div>
                    <div className="bg-brand-primary/10 border border-brand-primary px-4 py-2 rounded-md">
                        <span className="text-brand-primary font-bold">{users.length}</span> <span className="text-gray-400">Total Users</span>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-700">
                        <thead className="bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-gray-800 divide-y divide-gray-700">
                            {users.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">No users registered yet.</td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-700/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap font-medium text-white">{user.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-300">{user.email}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {user.isApproved ? (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                    Pending Approval
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {user.isApproved ? (
                                                <button 
                                                    onClick={() => handleApprovalToggle(user.id, true)}
                                                    className="text-red-400 hover:text-red-300 bg-red-900/20 hover:bg-red-900/40 px-3 py-1 rounded transition-colors"
                                                >
                                                    Revoke Access
                                                </button>
                                            ) : (
                                                <button 
                                                    onClick={() => handleApprovalToggle(user.id, false)}
                                                    className="text-green-400 hover:text-green-300 bg-green-900/20 hover:bg-green-900/40 px-3 py-1 rounded flex items-center gap-1 ml-auto transition-colors"
                                                >
                                                    <CheckCircleIcon className="w-4 h-4" /> Approve
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SuperAdminDashboard;