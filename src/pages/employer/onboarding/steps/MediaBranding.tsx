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
import { Image, UploadCloud } from 'lucide-react';

export default function MediaBranding() {
    const { control, register } = useFormContext();

    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-lg font-medium mb-4">Company Logo</h3>
                <FormField
                    control={control}
                    name="logoUrl"
                    render={({ field: { onChange, value, ...rest } }) => (
                        <FormItem>
                            <FormControl>
                                <div className="flex items-center gap-4">
                                    <div className="h-24 w-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
                                        {value instanceof FileList && value.length > 0 ? (
                                            <img
                                                src={URL.createObjectURL(value[0])}
                                                alt="Logo preview"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : value ? (
                                            <div className="text-sm text-center p-2 break-all">{typeof value === 'string' ? 'Image Set' : 'Selected'}</div>
                                        ) : (
                                            <Image className="h-8 w-8 text-gray-400" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <Input
                                            type="file"
                                            accept="image/png, image/jpeg"
                                            onChange={(e) => {
                                                onChange(e.target.files);
                                            }}
                                            {...rest}
                                            className="max-w-xs"
                                        />
                                        <FormDescription>
                                            Recommended size: 400x400px. Max 2MB. JPG or PNG.
                                        </FormDescription>
                                    </div>
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <div>
                <h3 className="text-lg font-medium mb-4">Banner Image</h3>
                <FormField
                    control={control}
                    name="bannerUrl"
                    render={({ field: { onChange, value, ...rest } }) => (
                        <FormItem>
                            <FormControl>
                                <div className="space-y-4">
                                    <div className="h-32 w-full rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden">
                                        {value instanceof FileList && value.length > 0 ? (
                                            <img
                                                src={URL.createObjectURL(value[0])}
                                                alt="Banner preview"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex flex-col items-center text-gray-400">
                                                <UploadCloud className="h-10 w-10 mb-2" />
                                                <span>Upload Banner Image</span>
                                            </div>
                                        )}
                                    </div>
                                    <Input
                                        type="file"
                                        accept="image/png, image/jpeg"
                                        onChange={(e) => {
                                            onChange(e.target.files);
                                        }}
                                        {...rest}
                                    />
                                </div>
                            </FormControl>
                            <FormDescription>
                                Recommended size: 1200x300px. Max 5MB.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <div>
                <h3 className="text-lg font-medium mb-4">Company Video</h3>
                <FormField
                    control={control}
                    name="videoUrl"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Video URL (YouTube/Vimeo)</FormLabel>
                            <FormControl>
                                <Input placeholder="https://youtube.com/watch?v=..." {...field} />
                            </FormControl>
                            <FormDescription>
                                Showcase your company culture with a video.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </div>
    );
}
