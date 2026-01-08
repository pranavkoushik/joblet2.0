import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Briefcase,
    Users,
    Settings,
    Building2,
    LogOut,
    PlusCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', href: '/employer/dashboard' },
    { icon: Briefcase, label: 'Jobs', href: '/employer/jobs' },
    { icon: Users, label: 'Applications', href: '/employer/applications' },
    { icon: Building2, label: 'Company Profile', href: '/employer/profile' },
    { icon: Settings, label: 'Settings', href: '/employer/settings' },
];

export function Sidebar() {
    return (
        <div className="w-64 bg-white border-r h-screen hidden md:flex flex-col sticky top-0">
            <div className="p-6 border-b">
                <h2 className="text-xl font-bold text-primary flex items-center gap-2">
                    <span className="bg-primary text-white p-1 rounded">JO</span> Joblet
                </h2>
                <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Recruiter Portal</p>
            </div>

            <div className="flex-1 py-6 px-4 space-y-2">
                <Button className="w-full mb-6" size="lg" onClick={() => window.location.href = '/post-job'}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Post a Job
                </Button>

                <nav className="space-y-1">
                    {sidebarItems.map((item) => (
                        <NavLink
                            key={item.href}
                            to={item.href}
                            className={({ isActive }) =>
                                cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                                )
                            }
                        >
                            <item.icon className="h-5 w-5" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
            </div>

            <div className="p-4 border-t">
                <button className="flex items-center gap-3 px-4 py-3 w-full text-left text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors">
                    <LogOut className="h-5 w-5" />
                    Sign Out
                </button>
            </div>
        </div>
    );
}
