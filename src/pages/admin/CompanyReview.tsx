import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminService } from '@/lib/adminService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, XCircle, ChevronLeft, Building2, Globe, MapPin, FileText, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function CompanyReview() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [company, setCompany] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (id) {
            loadCompany(id);
        }
    }, [id]);

    const loadCompany = async (companyId: string) => {
        setLoading(true);
        try {
            const data = await adminService.getCompanyDetails(companyId);
            setCompany(data);
        } catch (error) {
            console.error('Error loading company:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (status: 'verified' | 'rejected') => {
        if (!company) return;

        let notes = '';
        if (status === 'rejected') {
            notes = prompt('Please enter a reason for rejection:') || '';
            if (!notes) return; // Cancelled
        }

        setProcessing(true);
        try {
            await adminService.updateCompanyStatus(company.id, status, notes, user?.uid);
            alert(`Company has been ${status === 'verified' ? 'approved' : 'rejected'}.`);
            navigate('/admin/dashboard');
        } catch (error) {
            console.error('Action failed:', error);
            alert('Failed to update status.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!company) return <div className="p-8 text-center text-red-500">Company not found.</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white border-b sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" onClick={() => navigate('/admin/dashboard')}>
                            <ChevronLeft className="h-4 w-4 mr-1" /> Back
                        </Button>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-bold text-gray-900">{company.name}</h1>
                            <Badge variant={company.status === 'verified' ? 'default' : 'secondary'}>
                                {company.status}
                            </Badge>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="destructive"
                            onClick={() => handleAction('rejected')}
                            disabled={processing || company.status === 'rejected'}
                        >
                            <XCircle className="h-4 w-4 mr-2" /> Reject
                        </Button>
                        <Button
                            variant="default"
                            className="bg-green-600 hover:bg-green-700"
                            onClick={() => handleAction('verified')}
                            disabled={processing || company.status === 'verified'}
                        >
                            <CheckCircle className="h-4 w-4 mr-2" /> Approve
                        </Button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Company Overview</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Website</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Globe className="h-4 w-4 text-gray-400" />
                                            <a href={company.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{company.website || 'N/A'}</a>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Industry</label>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Building2 className="h-4 w-4 text-gray-400" />
                                            <span>{company.industry}</span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Size</label>
                                        <div className="mt-1">{company.company_size} employees</div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-500">Founded</label>
                                        <div className="mt-1">{company.founded_year || 'N/A'}</div>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-gray-500">Description</label>
                                    <p className="mt-1 text-gray-700 whitespace-pre-wrap">{company.description}</p>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-gray-500">Headquarters</label>
                                    <div className="flex items-center gap-2 mt-1">
                                        <MapPin className="h-4 w-4 text-gray-400" />
                                        <span>{company.headquarters_location?.city}, {company.headquarters_location?.country}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Social & Media</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <h4 className="font-medium mb-2">Social Links</h4>
                                        <div className="space-y-2">
                                            {company.social_links && Object.entries(company.social_links).map(([key, value]) => (
                                                value ? (
                                                    <div key={key} className="flex items-center gap-2">
                                                        <span className="capitalize w-20 text-sm text-gray-500">{key}:</span>
                                                        <a href={value as string} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline text-sm truncate">{value as string}</a>
                                                    </div>
                                                ) : null
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="font-medium mb-2">Images</h4>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-4">
                                                <div className="h-16 w-16 bg-gray-100 rounded border flex items-center justify-center">
                                                    {company.logo_url ? <img src={company.logo_url} alt="Logo" className="h-full w-full object-contain" /> : <span className="text-xs text-gray-400">No Logo</span>}
                                                </div>
                                                <div className="text-sm text-gray-500">Logo</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar / Verification Info */}
                    <div className="space-y-6">
                        <Card className="border-l-4 border-l-blue-500">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-blue-500" /> Verification Documents
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Alert>
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Review Carefully</AlertTitle>
                                    <AlertDescription>
                                        Check business registration number against official records.
                                    </AlertDescription>
                                </Alert>

                                <div className="space-y-3">
                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase">Registration Number</label>
                                        <div className="font-mono text-sm bg-gray-100 p-2 rounded mt-1">{company.business_registration_number}</div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase">Tax ID</label>
                                        <div className="font-mono text-sm bg-gray-100 p-2 rounded mt-1">{company.tax_id || 'N/A'}</div>
                                    </div>

                                    <div>
                                        <label className="text-xs font-medium text-gray-500 uppercase">Document</label>
                                        {company.verification_documents && company.verification_documents.length > 0 ? (
                                            <div className="mt-2">
                                                <a
                                                    href={company.verification_documents[0]}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-2 p-3 border rounded hover:bg-gray-50 transition-colors"
                                                >
                                                    <FileText className="h-5 w-5 text-red-500" />
                                                    <span className="text-sm font-medium text-gray-700">View Document</span>
                                                </a>
                                            </div>
                                        ) : (
                                            <div className="mt-1 text-sm text-gray-500 italic">No document uploaded</div>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Submitter Info</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {company.recruiters ? (
                                    <div className="space-y-3 text-sm">
                                        <div><span className="text-gray-500">Name:</span> {company.recruiters.full_name}</div>
                                        <div><span className="text-gray-500">Email:</span> {company.recruiters.email}</div>
                                        <div><span className="text-gray-500">Phone:</span> {company.recruiters.phone || 'N/A'}</div>
                                    </div>
                                ) : (
                                    <div className="text-sm text-gray-500">Recruiter info not available</div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
