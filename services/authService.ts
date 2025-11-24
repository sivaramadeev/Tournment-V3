
import { User } from '../types';

const USERS_STORAGE_KEY = 'saas_users_db';
const SESSION_STORAGE_KEY = 'saas_current_user';

// Hardcoded Super Admin Credentials
const SUPER_ADMIN_EMAIL = 'admin@saas.com';
const SUPER_ADMIN_PASS = 'admin123';

export const authService = {
    getUsers: (): User[] => {
        const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
        let users: User[] = usersJson ? JSON.parse(usersJson) : [];
        
        // Bootstrap Super Admin if not exists
        if (!users.find(u => u.email === SUPER_ADMIN_EMAIL)) {
            const superAdmin: User = {
                id: 'super-admin-01',
                name: 'SaaS Owner',
                email: SUPER_ADMIN_EMAIL,
                password: SUPER_ADMIN_PASS,
                isApproved: true,
                role: 'superadmin'
            };
            users.push(superAdmin);
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
        }

        return users;
    },

    saveUser: (user: User) => {
        const users = authService.getUsers();
        // Check if updating existing or adding new
        const existingIndex = users.findIndex(u => u.id === user.id);
        if (existingIndex >= 0) {
            users[existingIndex] = user;
        } else {
            users.push(user);
        }
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    },

    register: (name: string, email: string, password: string): User => {
        const users = authService.getUsers();
        if (users.find(u => u.email === email)) {
            throw new Error('User with this email already exists');
        }

        const newUser: User = {
            id: `user-${Date.now()}`,
            name,
            email,
            password,
            isApproved: false, // Default to false for new registrations
            role: 'user'
        };

        authService.saveUser(newUser);
        return newUser;
    },

    login: (email: string, password: string): User => {
        const users = authService.getUsers();
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            throw new Error('Invalid email or password');
        }

        // Allow Super Admin even if isApproved is somehow false (safety net)
        if (!user.isApproved && user.role !== 'superadmin') {
            throw new Error('ACCOUNT_PENDING'); 
        }
        
        const safeUser: User = {
            id: user.id,
            name: user.name,
            email: user.email,
            isApproved: user.isApproved,
            role: user.role
        };
        
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeUser));
        return safeUser;
    },

    logout: () => {
        localStorage.removeItem(SESSION_STORAGE_KEY);
    },

    getCurrentUser: (): User | null => {
        const stored = localStorage.getItem(SESSION_STORAGE_KEY);
        return stored ? JSON.parse(stored) : null;
    },

    // Super Admin Functions
    toggleUserApproval: (userId: string, isApproved: boolean) => {
        const users = authService.getUsers();
        const userIndex = users.findIndex(u => u.id === userId);
        if (userIndex === -1) return;

        users[userIndex].isApproved = isApproved;
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }
};