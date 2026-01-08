import React from 'react';
import { useFormContext } from 'react-hook-form';
import {
    FormField,
    FormItem,
    FormLabel,
    FormControl,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

export default function JobLocation() {
    const { control, watch } = useFormContext();
    const workplaceType = watch('workplaceType');

    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-lg font-medium mb-4">Location</h3>
                <FormField
                    control={control}
                    name="workplaceType"
                    render={({ field }) => (
                        <FormItem className="mb-4">
                            <FormLabel>Workplace Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select workplace type" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="onsite">On-site</SelectItem>
                                    <SelectItem value="hybrid">Hybrid</SelectItem>
                                    <SelectItem value="remote">Remote</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {workplaceType !== 'remote' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={control}
                            name="location.country"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Country</FormLabel>
                                    <FormControl>
                                        <Input placeholder="United States" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={control}
                            name="location.city"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>City</FormLabel>
                                    <FormControl>
                                        <Input placeholder="San Francisco" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                )}
                {workplaceType === 'remote' && (
                    <FormField
                        control={control}
                        name="location.country" // Still capture country for legal/tax purposes often needed
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Primary Location / Region (Optional)</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. US Only, Worldwide" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                )}
            </div>

            <div className="border-t pt-6">
                <h3 className="text-lg font-medium mb-4">Compensation</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <FormField
                        control={control}
                        name="salary.min"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Minimum</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="50000" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="salary.max"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Maximum</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="80000" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                    <FormField
                        control={control}
                        name="salary.currency"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Currency</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="USD" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="USD">USD ($)</SelectItem>
                                        <SelectItem value="EUR">EUR (€)</SelectItem>
                                        <SelectItem value="GBP">GBP (£)</SelectItem>
                                        <SelectItem value="CAD">CAD ($)</SelectItem>
                                        <SelectItem value="AUD">AUD ($)</SelectItem>
                                        <SelectItem value="INR">INR (₹)</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="salary.period"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Per</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Yearly" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="hourly">Hour</SelectItem>
                                        <SelectItem value="monthly">Month</SelectItem>
                                        <SelectItem value="yearly">Year</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    control={control}
                    name="salary.showSalary"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 p-4 border rounded-md">
                            <FormControl>
                                <Checkbox
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel>
                                    Show salary range on job post
                                </FormLabel>
                                <p className="text-sm text-gray-500">
                                    We highly recommend transparency. Jobs with salary ranges get 2x more applicants.
                                </p>
                            </div>
                        </FormItem>
                    )}
                />
            </div>
        </div>
    );
}
