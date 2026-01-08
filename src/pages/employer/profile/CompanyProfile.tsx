import React, { useState, useEffect } from 'react';
import { Sidebar } from '../dashboard/components/Sidebar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth-context';
import { recruiterService } from '@/lib/recruiterService';
import {
    Building2,
    Globe,
    MapPin,
    Users,
    Calendar,
    FileText,
    Shield,
    Mail,
    Pencil,
    CheckCircle,
    Clock
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CompanyProfile() {
    const { user } = useAuth();
    const [companyData, setCompanyData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCompanyData() {
            if (!user) return;
            try {
                const recruiter = await recruiterService.getRecruiterByFirebaseUid(user.uid);
                if (recruiter?.company_id) {
                    const company = await recruiterService.getCompany(recruiter.company_id);
                    setCompanyData(company);
                }
            } catch (error) {
                console.error("Error fetching company data:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchCompanyData();
    }, [user]);

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <div className="flex-1 p-8">
                    <div className="max-w-5xl mx-auto">
                        <p className="text-center text-gray-500">Loading company profile...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!companyData) {
        return (
            <div className="flex min-h-screen bg-gray-50">
                <Sidebar />
                <div className="flex-1 p-8">
                    <div className="max-w-5xl mx-auto">
                        <p className="text-center text-gray-500">No company data found</p>
                    </div>
                </div>
            </div>
        );
    }

    const socialLinks = companyData.social_links || {};
    const status = companyData.status || 'pending_review';

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />

            <div className="flex-1">
                <main className="p-8 max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Company Profile</h1>
                            <p className="text-gray-600 mt-1">View and manage your company information</p>
                        </div>
                        <Button variant="outline" className="gap-2">
                            <Pencil className="h-4 w-4" />
                            Edit Profile
                        </Button>
                    </div>

                    {/* Status Alert */}
                    {status === 'pending_review' && (
                        <Alert className="mb-6 bg-yellow-50 border-yellow-200">
                            <Clock className="h-4 w-4 text-yellow-600" />
                            <AlertTitle className="text-yellow-800">Profile Under Review</AlertTitle>
                            <AlertDescription className="text-yellow-700">
                                Your company profile is currently being verified. This typically takes 1-2 business days.
                            </AlertDescription>
                        </Alert>
                    )}

                    {status === 'verified' && (
                        <Alert className="mb-6 bg-green-50 border-green-200">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            <AlertTitle className="text-green-800">Profile Verified</AlertTitle>
                            <AlertDescription className="text-green-700">
                                Your company profile has been successfully verified!
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Basic Information */}
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="h-5 w-5" />
                                Basic Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InfoItem
                                    label="Company Name"
                                    value={companyData.name}
                                    icon={<Building2 className="h-4 w-4" />}
                                />
                                <InfoItem
                                    label="Website"
                                    value={socialLinks.website || 'Not provided'}
                                    icon={<Globe className="h-4 w-4" />}
                                    link={socialLinks.website}
                                />
                                <InfoItem
                                    label="Industry"
                                    value={socialLinks.industry || 'Not provided'}
                                    icon={<FileText className="h-4 w-4" />}
                                    capitalize
                                />
                                <InfoItem
                                    label="Company Size"
                                    value={socialLinks.company_size ? `${socialLinks.company_size} employees` : 'Not provided'}
                                    icon={<Users className="h-4 w-4" />}
                                />
                                <InfoItem
                                    label="Founded Year"
                                    value={socialLinks.founded_year || 'Not provided'}
                                    icon={<Calendar className="h-4 w-4" />}
                                />
                                <InfoItem
                                    label="Company Type"
                                    value={socialLinks.company_type || 'Not provided'}
                                    icon={<Building2 className="h-4 w-4" />}
                                    capitalize
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Location */}
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="h-5 w-5" />
                                Location
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InfoItem
                                    label="Country"
                                    value={socialLinks.headquarters_country || 'Not provided'}
                                />
                                <InfoItem
                                    label="City"
                                    value={socialLinks.headquarters_city || 'Not provided'}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Description & Mission */}
                    {(socialLinks.description || socialLinks.mission_statement) && (
                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle>About the Company</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {socialLinks.description && (
                                    <div>
                                        <h4 className="font-semibold text-sm text-gray-500 mb-2">Description</h4>
                                        <p className="text-gray-700 leading-relaxed">{socialLinks.description}</p>
                                    </div>
                                )}
                                {socialLinks.mission_statement && (
                                    <div>
                                        <h4 className="font-semibold text-sm text-gray-500 mb-2">Mission Statement</h4>
                                        <p className="text-gray-700 leading-relaxed">{socialLinks.mission_statement}</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Verification Details */}
                    <Card className="mb-6">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="h-5 w-5" />
                                Verification Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InfoItem
                                    label="Registration Number"
                                    value={socialLinks.business_registration_number || 'Not provided'}
                                />
                                <InfoItem
                                    label="Tax ID"
                                    value={socialLinks.tax_id || 'Not provided'}
                                />
                                <InfoItem
                                    label="Authorized Signatory"
                                    value={socialLinks.auth_signatory_name || 'Not provided'}
                                />
                                <InfoItem
                                    label="Signatory Email"
                                    value={socialLinks.auth_signatory_email || 'Not provided'}
                                    icon={<Mail className="h-4 w-4" />}
                                />
                                <div className="md:col-span-2">
                                    <InfoItem
                                        label="Verification Status"
                                        value={
                                            <Badge
                                                variant="secondary"
                                                className={status === 'verified' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}
                                            >
                                                {status === 'verified' ? 'Verified' : 'Pending Review'}
                                            </Badge>
                                        }
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Social Links */}
                    {(socialLinks.linkedin || socialLinks.twitter || socialLinks.facebook) && (
                        <Card>
                            <CardHeader>
                                <CardTitle>Social Media</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {socialLinks.linkedin && (
                                        <Button variant="outline" asChild className="justify-start">
                                            <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                                                LinkedIn
                                            </a>
                                        </Button>
                                    )}
                                    {socialLinks.twitter && (
                                        <Button variant="outline" asChild className="justify-start">
                                            <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer">
                                                Twitter
                                            </a>
                                        </Button>
                                    )}
                                    {socialLinks.facebook && (
                                        <Button variant="outline" asChild className="justify-start">
                                            <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer">
                                                Facebook
                                            </a>
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </main>
            </div>
        </div>
    );
}

function InfoItem({ label, value, icon, link, capitalize }: {
    label: string;
    value: any;
    icon?: React.ReactNode;
    link?: string;
    capitalize?: boolean;
}) {
    const displayValue = typeof value === 'string' && capitalize
        ? value.charAt(0).toUpperCase() + value.slice(1)
        : value;

    return (
        <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-500 mb-1">
                {icon}
                {label}
            </div>
            {link ? (
                <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base text-blue-600 hover:underline"
                >
                    {displayValue}
                </a>
            ) : (
                <div className="text-base font-medium text-gray-900">
                    {displayValue}
                </div>
            )}
        </div>
    );
}
