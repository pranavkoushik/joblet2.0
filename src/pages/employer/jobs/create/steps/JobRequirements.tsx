import React, { useState } from 'react';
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
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function JobRequirements() {
    const { control, getValues, setValue, watch } = useFormContext();
    const [skillInput, setSkillInput] = useState('');

    // Watch skills to re-render when they change
    const skills = watch('requiredSkills') || [];

    const addSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
        if (e.type === 'keydown' && (e as React.KeyboardEvent).key !== 'Enter') return;
        e.preventDefault();

        const trimmed = skillInput.trim();
        if (trimmed && !skills.includes(trimmed)) {
            setValue('requiredSkills', [...skills, trimmed], { shouldValidate: true });
            setSkillInput('');
        }
    };

    const removeSkill = (skillToRemove: string) => {
        setValue('requiredSkills', skills.filter((s: string) => s !== skillToRemove), { shouldValidate: true });
    };

    return (
        <div className="space-y-8">
            <div>
                <FormLabel>Required Skills</FormLabel>
                <div className="flex gap-2 mt-2">
                    <Input
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={addSkill}
                        placeholder="Type a skill and press Enter (e.g. React, TypeScript)"
                        className="max-w-md"
                    />
                    <Button type="button" onClick={addSkill} variant="secondary">Add</Button>
                </div>

                {skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                        {skills.map((skill: string) => (
                            <div key={skill} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-1">
                                {skill}
                                <button type="button" onClick={() => removeSkill(skill)} className="hover:text-blue-600">
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                <div className="mt-2 text-sm text-red-500">
                    {/* Simple error display manually since it's a custom input interaction */}
                    {/* Ideally we use FormField for the array itself to get standard error handling */}
                </div>
            </div>

            {/* Hidden field to effectively register the array for validation if needed, 
           though useFormContext already handles the state. 
           We use a FormField just to render the error message properly. */}
            <FormField
                control={control}
                name="requiredSkills"
                render={({ fieldState }) => (
                    <FormItem>
                        {fieldState.error && (
                            <FormMessage>{fieldState.error.message}</FormMessage>
                        )}
                    </FormItem>
                )}
            />

            <FormField
                control={control}
                name="qualifications"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Qualifications / Education</FormLabel>
                        <FormControl>
                            <Textarea
                                placeholder="e.g. Bachelor's degree in Computer Science or equivalent..."
                                className="min-h-[100px]"
                                {...field}
                            />
                        </FormControl>
                        <FormDescription>
                            List essential education or certification requirements.
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    );
}
