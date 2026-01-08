import React from 'react';
import { useFormContext } from 'react-hook-form';
import {
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
    FormDescription,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { FileText, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function VerificationDocs() {
    const { control } = useFormContext();

    return (
        <div className="space-y-8">
            <Alert variant="default" className="bg-blue-50 border-blue-200">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertTitle className="text-blue-800">Verification Required</AlertTitle>
                <AlertDescription className="text-blue-700">
                    To ensure quality and trust on our platform, we verify all employer accounts.
                    Your job postings will be pending review until your company is verified.
                </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                    control={control}
                    name="businessRegNumber"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Business Registration / Incorporation Number</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. U12345MH2023PTC..." {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={control}
                    name="taxId"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tax ID / GST Number</FormLabel>
                            <FormControl>
                                <Input placeholder="Optional" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <div>
                <h3 className="text-lg font-medium mb-4">Registration Document</h3>
                <FormField
                    control={control}
                    name="verificationDoc"
                    render={({ field: { onChange, value, ...rest } }) => (
                        <FormItem>
                            <FormControl>
                                <div className="border border-gray-200 rounded-md p-4">
                                    <div className="flex items-center gap-4 mb-3">
                                        <div className="p-3 bg-gray-100 rounded-full">
                                            <FileText className="h-6 w-6 text-gray-500" />
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900">Upload Registration Certificate</div>
                                            <div className="text-sm text-gray-500">PDF, JPG, or PNG. Max 10MB.</div>
                                        </div>
                                    </div>
                                    <Input
                                        type="file"
                                        accept=".pdf,image/*"
                                        onChange={(e) => {
                                            onChange(e.target.files);
                                        }}
                                        {...rest}
                                    />
                                </div>
                            </FormControl>
                            {value instanceof FileList && value.length > 0 && (
                                <FormDescription className="mt-2 text-green-600">
                                    Selected: {value[0].name}
                                </FormDescription>
                            )}
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <div className="border-t pt-6">
                <h3 className="text-lg font-medium mb-4">Authorized Signatory</h3>
                <p className="text-sm text-gray-500 mb-6">
                    Please provide details of the person authorized to manage this account.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={control}
                        name="authSignatoryName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="John Doe" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={control}
                        name="authSignatoryEmail"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Official Email</FormLabel>
                                <FormControl>
                                    <Input placeholder="john@company.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </div>

            <FormField
                control={control}
                name="declaration"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                        <FormControl>
                            <input
                                type="checkbox"
                                checked={field.value}
                                onChange={field.onChange}
                                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                            />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>
                                I declare that the information provided is accurate and I am authorized to represent this company.
                            </FormLabel>
                            <FormMessage />
                        </div>
                    </FormItem>
                )}
            />
        </div >
    );
}
