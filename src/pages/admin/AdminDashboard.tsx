import React, { useEffect, useState } from 'react';
import { adminService } from '@/lib/adminService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useNavigate } from 'react-router-dom';
import { Eye, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Company {
    id: string;
    name: string;
    status: string;
    social_links?: any;
    created_at: string;
    recruiter_name?: string;
    recruiter_email?: string;
    industry?: string;
    website?: string;
    headquarters_location?: {
        city?: string;
        country?: string;
    };
}

export default function AdminDashboard() {
    const [pendingCompanies, setPendingCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await adminService.getPendingCompanies();
            setPendingCompanies(data || []);
        } catch (error) {
            console.error('Error loading admin data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'verified':
                return <Badge variant="default" className="bg-green-600">Verified</Badge>;
            case 'rejected':
                return <Badge variant="destructive">Rejected</Badge>;
            case 'pending_review':
                return <Badge variant="secondary" className="bg-orange-100 text-orange-800">Pending Review</Badge>; // warning variant not standard in shadcn default
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="text-gray-600">Manage company verifications and platform settings.</p>
                    </div>
                    <Button onClick={loadData}>Refresh Data</Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                            <Clock className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{pendingCompanies.length}</div>
                            <p className="text-xs text-muted-foreground">Companies awaiting verification</p>
                        </CardContent>
                    </Card>
                    {/* Placeholders for other stats */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Verified Companies</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">--</div>
                            <p className="text-xs text-muted-foreground">Total verified active companies</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
                            <Briefcase className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">--</div>
                            <p className="text-xs text-muted-foreground">Active job postings</p>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Verification Queue</CardTitle>
                        <CardDescription>Review and approve new company registrations.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="text-center py-8">Loading...</div>
                        ) : pendingCompanies.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">No pending companies found.</div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Company Name</TableHead>
                                        <TableHead>Industry</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Website</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Submitted On</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {pendingCompanies.map((company) => (
                                        <TableRow key={company.id}>
                                            <TableCell className="font-medium">{company.name}</TableCell>
                                            <TableCell>{company.social_links?.industry || 'N/A'}</TableCell>
                                            <TableCell>{company.social_links?.headquarters_city || ''}{company.social_links?.headquarters_city && company.social_links?.headquarters_country ? ', ' : ''}{company.social_links?.headquarters_country || 'N/A'}</TableCell>
                                            <TableCell>
                                                {company.social_links?.website && (
                                                    <a href={company.social_links.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                                        Visit
                                                    </a>
                                                )}
                                            </TableCell>
                                            <TableCell>{getStatusBadge(company.status)}</TableCell>
                                            <TableCell>{new Date(company.created_at).toLocaleDateString()}</TableCell>
                                            <TableCell className="text-right">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => navigate(`/admin/company/${company.id}`)}
                                                >
                                                    <Eye className="mr-2 h-4 w-4" /> Review
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function Briefcase(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            <rect width="20" height="14" x="2" y="6" rx="2" />
        </svg>
    )
}
