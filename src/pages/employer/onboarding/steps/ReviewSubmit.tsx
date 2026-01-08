import React from 'react';
import { useFormContext } from 'react-hook-form';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { FormField, FormItem, FormControl, FormLabel, FormMessage } from '@/components/ui/form';

export default function ReviewSubmit() {
    const { getValues, control } = useFormContext();
    const values = getValues();

    return (
        <div className="space-y-8">
            <div className="bg-gray-50 p-6 rounded-lg border">
                <h3 className="text-xl font-bold mb-6 text-gray-900">Review Information</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
                    <div>
                        <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Basic Info</h4>
                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">Company Name</dt>
                                <dd className="font-medium text-gray-900">{values.companyName}</dd>
                            </div>
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">Website</dt>
                                <dd className="font-medium text-gray-900 truncate max-w-[200px]">{values.website || 'N/A'}</dd>
                            </div>
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">Industry</dt>
                                <dd className="font-medium text-gray-900 capitalize">{values.industry}</dd>
                            </div>
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">Size</dt>
                                <dd className="font-medium text-gray-900">{values.companySize}</dd>
                            </div>
                        </dl>
                    </div>

                    <div>
                        <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Location</h4>
                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">Country</dt>
                                <dd className="font-medium text-gray-900">{values.headquartersCountry}</dd>
                            </div>
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">City</dt>
                                <dd className="font-medium text-gray-900">{values.headquartersCity}</dd>
                            </div>
                        </dl>
                    </div>

                    <div className="md:col-span-2">
                        <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Verification</h4>
                        <dl className="space-y-2 text-sm">
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">Registration Number</dt>
                                <dd className="font-medium text-gray-900">{values.businessRegNumber}</dd>
                            </div>
                            <div className="flex justify-between border-b pb-1">
                                <dt className="text-gray-600">Authorized Signatory</dt>
                                <dd className="font-medium text-gray-900">{values.authSignatoryName} ({values.authSignatoryEmail})</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </div>

            <div className="pt-4">
                <FormField
                    control={control}
                    name="declaration"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow">
                            <FormControl>
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel>
                                    I declare that the information provided is accurate and I am authorized to represent this company. I understand that providing false information may lead to account suspension.
                                </FormLabel>
                                <FormMessage />
                            </div>
                        </FormItem>
                    )}
                />
            </div>
        </div>
    );
}
