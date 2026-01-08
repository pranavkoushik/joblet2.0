import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, DollarSign, Briefcase } from 'lucide-react';

export default function ReviewPublish() {
    const { getValues } = useFormContext();
    const values = getValues();

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg border p-6 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">{values.title || 'Untitled Job'}</h2>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                                <Briefcase className="h-4 w-4" />
                                <span className="capitalize">{values.category}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                <span>
                                    {values.workplaceType === 'remote'
                                        ? 'Remote'
                                        : `${values.location?.city}, ${values.location?.country}`}
                                </span>
                            </div>
                            {values.salary?.showSalary && (
                                <div className="flex items-center gap-1">
                                    <DollarSign className="h-4 w-4" />
                                    <span>
                                        {values.salary.min && values.salary.max
                                            ? `${values.salary.currency} ${values.salary.min} - ${values.salary.max}`
                                            : 'Salary Competitive'}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                    <Badge variant="outline" className="capitalize">{values.jobType?.replace('_', ' ')}</Badge>
                </div>

                <div className="mt-6 border-t pt-6">
                    <h3 className="text-lg font-semibold mb-2">Description</h3>
                    <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">
                        {values.description || 'No description provided.'}
                    </div>
                </div>

                <div className="mt-6 border-t pt-6">
                    <h3 className="text-lg font-semibold mb-3">Requirements</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {values.requiredSkills?.map((skill: string) => (
                            <Badge key={skill} variant="secondary">{skill}</Badge>
                        ))}
                    </div>
                    {values.qualifications && (
                        <div>
                            <h4 className="text-sm font-medium text-gray-900 mb-1">Qualifications</h4>
                            <p className="text-gray-700 whitespace-pre-wrap">{values.qualifications}</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-md text-blue-800 text-sm">
                <strong>Ready to publish?</strong> Your job will be submitted for review. Once approved, it will be visible to thousands of candidates.
            </div>
        </div>
    );
}
