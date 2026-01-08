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
import { Textarea } from '@/components/ui/textarea';

export default function JobDescription() {
    const { control } = useFormContext();

    return (
        <div className="space-y-8">
            <FormField
                control={control}
                name="summary"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Short Summary</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Briefly describe the role in 2-3 sentences. This will be shown in search results."
                                className="h-24 resize-none"
                                {...field}
                            />
                        </FormControl>
                        <FormDescription>
                            Max 200 characters.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                control={control}
                name="description"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Full Job Description</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="Describe the role, responsibilities, and what you're looking for..."
                                className="min-h-[300px]"
                                {...field}
                            />
                        </FormControl>
                        <FormDescription>
                            Be as detailed as possible. You can copy-paste from a document.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    );
}
