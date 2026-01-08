import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Briefcase, Users, Eye, TrendingUp, AlertCircle, Clock, BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { recruiterService } from '@/lib/recruiterService';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function EmployerDashboard() {
    const { user } = useAuth();
    const [companyStatus, setCompanyStatus] = useState<string | null>(null);
    const [companyData, setCompanyData] = useState<any>(null);
    const [dashboardStats, setDashboardStats] = useState<any>(null);
    const [recentApplications, setRecentApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchDashboardData() {
            if (!user) return;
            try {
                const recruiter = await recruiterService.getRecruiterByFirebaseUid(user.uid);
                if (recruiter?.company_id) {
                    // Fetch company data
                    const company = await recruiterService.getCompany(recruiter.company_id);
                    setCompanyStatus(company.status);
                    setCompanyData(company);

                    // Fetch dashboard stats
                    const stats = await recruiterService.getDashboardStats(recruiter.company_id);
                    setDashboardStats(stats);

                    // Fetch recent applications
                    const applications = await recruiterService.getRecentApplications(recruiter.company_id, 5);
                    setRecentApplications(applications);
                }
            } catch (error) {
                console.error("Error fetching dashboard data:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchDashboardData();
    }, [user]);

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />

            <div className="flex-1">
                {/* Mobile Header (TODO: Add functionality) */}
                <header className="bg-white border-b p-4 md:hidden">
                    <h1 className="text-xl font-bold">Joblet</h1>
                </header>

                <main className="p-8 max-w-7xl mx-auto">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                            <p className="text-gray-600 mt-1">Welcome back! Here's what's happening today.</p>
                        </div>
                        <div className="flex gap-4">
                            {/* <Button variant="outline">View Public Profile</Button> */}
                        </div>
                    </div>

                    {companyStatus === 'pending_review' && (
                        <div className="mb-8">
                            <Alert variant="default" className="bg-yellow-50 border-yellow-200">
                                <Clock className="h-4 w-4 text-yellow-600" />
                                <AlertTitle className="text-yellow-800">Company Profile Under Review</AlertTitle>
                                <AlertDescription className="text-yellow-700">
                                    Your company profile is currently being reviewed by our team. You can post jobs, but they will not be visible to candidates until your account is verified.
                                </AlertDescription>
                            </Alert>
                        </div>
                    )}
                    {companyStatus === 'verified' && (
                        <div className="mb-8">
                            <Alert variant="default" className="bg-green-50 border-green-200">
                                <BadgeCheck className="h-4 w-4 text-green-600" />
                                <AlertTitle className="text-green-800">Account Verified</AlertTitle>
                                <AlertDescription className="text-green-700">
                                    Your company profile has been verified. You now have full access to all features.
                                </AlertDescription>
                            </Alert>
                        </div>
                    )}

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatsCard
                            title="Active Jobs"
                            value={dashboardStats?.active_jobs?.toString() || "0"}
                            trend={dashboardStats?.active_jobs > 0 ? `${dashboardStats.active_jobs} active` : "No active jobs"}
                            icon={Briefcase}
                            color="text-blue-600"
                            bg="bg-blue-50"
                        />
                        <StatsCard
                            title="New Applications"
                            value={dashboardStats?.new_applications?.toString() || "0"}
                            trend={dashboardStats?.applications_last_week > 0 ? `${dashboardStats.applications_last_week} this week` : "No new applications"}
                            icon={Users}
                            color="text-purple-600"
                            bg="bg-purple-50"
                        />
                        <StatsCard
                            title="Profile Views"
                            value={dashboardStats?.profile_views?.toString() || "0"}
                            trend={dashboardStats?.profile_views_last_week > 0 ? `${dashboardStats.profile_views_last_week} this week` : "No views yet"}
                            icon={Eye}
                            color="text-green-600"
                            bg="bg-green-50"
                        />
                        <StatsCard
                            title="Total Applications"
                            value={dashboardStats?.total_applications?.toString() || "0"}
                            trend={dashboardStats?.total_applications > 0 ? "All time" : "No applications"}
                            icon={TrendingUp}
                            color="text-orange-600"
                            bg="bg-orange-50"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Recent Applications - Takes up 2/3 */}
                        <div className="lg:col-span-2 space-y-6">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle>Recent Applications</CardTitle>
                                        <CardDescription>
                                            {recentApplications.length > 0
                                                ? `You have ${recentApplications.length} recent application${recentApplications.length > 1 ? 's' : ''}`
                                                : "No applications yet"}
                                        </CardDescription>
                                    </div>
                                    {recentApplications.length > 0 && <Button variant="ghost" size="sm">View All</Button>}
                                </CardHeader>
                                <CardContent>
                                    <RecentApplicationsTable applications={recentApplications} />
                                </CardContent>
                            </Card>
                        </div>

                        {/* Side Widgets */}
                        <div className="space-y-6">
                            {/* Profile Health */}
                            <Card>
                                <CardHeader>
                                    <CardTitle>Profile Health</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center justify-center p-4">
                                        <div className="relative h-32 w-32 flex items-center justify-center rounded-full border-8 border-green-100 border-t-green-500">
                                            <span className="text-2xl font-bold text-green-600">85%</span>
                                        </div>
                                    </div>
                                    <div className="space-y-3 mt-4">
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <AlertCircle className="h-4 w-4 text-orange-500" />
                                            <span>Add a company video</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                            <AlertCircle className="h-4 w-4 text-orange-500" />
                                            <span>Verify tax information</span>
                                        </div>
                                    </div>
                                    <Button className="w-full mt-6" variant="outline" onClick={() => window.location.href = '/employer/profile'}>
                                        Complete Profile
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

function StatsCard({ title, value, trend, icon: Icon, color, bg }: any) {
    return (
        <Card>
            <CardContent className="p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-sm font-medium text-gray-500">{title}</p>
                        <h3 className="text-2xl font-bold mt-2 text-gray-900">{value}</h3>
                    </div>
                    <div className={`p-3 rounded-lg ${bg}`}>
                        <Icon className={`h-6 w-6 ${color}`} />
                    </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-gray-500">
                    <span className="text-green-600 font-medium mr-1">{trend}</span>
                </div>
            </CardContent>
        </Card>
    )
}

function RecentApplicationsTable({ applications }: { applications: any[] }) {
    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays === 1) return '1 day ago';
        return `${diffDays} days ago`;
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    if (applications.length === 0) {
        return (
            <div className="text-center py-12 text-gray-500">
                <p className="text-lg">No applications yet</p>
                <p className="text-sm mt-2">Applications will appear here when candidates apply to your jobs</p>
            </div>
        );
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Job Role</TableHead>
                    <TableHead>Applied</TableHead>
                    <TableHead>Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {applications.map((app) => (
                    <TableRow key={app.id}>
                        <TableCell className="font-medium">
                            <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                                    {getInitials(app.candidate_name)}
                                </div>
                                <div>
                                    <div className="font-semibold">{app.candidate_name}</div>
                                    <div className="text-xs text-gray-500">{app.candidate_email}</div>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>{app.job_title}</TableCell>
                        <TableCell className="text-gray-500">{formatTime(app.applied_at)}</TableCell>
                        <TableCell>
                            <Badge
                                variant="secondary"
                                className={
                                    app.status === 'new' ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' :
                                        app.status === 'reviewing' ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100' :
                                            app.status === 'shortlisted' ? 'bg-green-100 text-green-700 hover:bg-green-100' :
                                                app.status === 'rejected' ? 'bg-red-100 text-red-700 hover:bg-red-100' :
                                                    'bg-gray-100 text-gray-700 hover:bg-gray-100'
                                }
                            >
                                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                            </Badge>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}
