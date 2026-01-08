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
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';

const BENEFITS_OPTIONS = [
    { id: 'remote', label: 'Remote Work' },
    { id: 'health', label: 'Health Insurance' },
    { id: 'dental', label: 'Dental Insurance' },
    { id: '401k', label: '401k / Retirement' },
    { id: 'unlimited_pto', label: 'Unlimited PTO' },
    { id: 'learning', label: 'Learning Budget' },
    { id: 'equity', label: 'Equity / Stock Options' },
    { id: 'gym', label: 'Gym Membership' },
];

export default function CompanyDetails() {
    const { control } = useFormContext();

    return (
        <div className="space-y-8">
            <FormField
                control={control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Company Description</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Tell us about your company, history, and what makes it unique..."
                                className="min-h-[150px]"
                                {...field}
                                ref={field.ref}
                            />
                        </FormControl>
                        <FormDescription>
                            Min 50 characters. This will be displayed on your company profile and job postings.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={control}
                name="missionStatement"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Mission Statement (Optional)</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="What is your company's mission?"
                                className="min-h-[80px]"
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <div>
                <h3 className="mb-4 text-lg font-medium">Benefits</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                        control={control}
                        name="benefits"
                        render={() => (
                            <FormItem className="col-span-2">
                                <div className="grid grid-cols-2 gap-2">
                                    {BENEFITS_OPTIONS.map((item) => (
                                        <FormField
                                            key={item.id}
                                            control={control}
                                            name="benefits"
                                            render={({ field }) => {
                                                return (
                                                    <FormItem
                                                        key={item.id}
                                                        className="flex flex-row items-start space-x-3 space-y-0"
                                                    >
                                                        <FormControl>
                                                            <Checkbox
                                                                checked={field.value?.includes(item.id)}
                                                                onCheckedChange={(checked) => {
                                                                    return checked
                                                                        ? field.onChange([...(field.value || []), item.id])
                                                                        : field.onChange(
                                                                            field.value?.filter(
                                                                                (value: string) => value !== item.id
                                                                            )
                                                                        )
                                                                }}
                                                            />
                                                        </FormControl>
                                                        <FormLabel className="font-normal">
                                                            {item.label}
                                                        </FormLabel>
                                                    </FormItem>
                                                )
                                            }}
                                        />
                                    ))}
                                </div>
                            </FormItem>
                        )}
                    />
                </div>
            </div>

            <div>
                <h3 className="mb-4 text-lg font-medium">Social Media</h3>
                <div className="space-y-4">
                    <FormField
                        control={control}
                        name="socialLinks.linkedin"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>LinkedIn URL</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://linkedin.com/company/..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="socialLinks.twitter"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Twitter / X URL</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://twitter.com/..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={control}
                        name="socialLinks.facebook"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Facebook URL</FormLabel>
                                <FormControl>
                                    <Input placeholder="https://facebook.com/..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>
            </div>
        </div>
    );
}
