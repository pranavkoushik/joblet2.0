import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface CreateCompanyFormProps {
    onCompanyCreated: (companyId: string) => void;
}

export function CreateCompanyForm({ onCompanyCreated }: CreateCompanyFormProps) {
    const [companyName, setCompanyName] = useState('');
    const [website, setWebsite] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            // Placeholder API call
            const response = await api.createCompany({ name: companyName, website });
            if (response.success) {
                onCompanyCreated(response.data.id);
            } else {
                setError(response.error || 'Failed to create company.');
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred.');
        }
        setLoading(false);
    };

    return (
        <form onSubmit={handleCreate} className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="company-name">Company Name</Label>
                <Input 
                    id="company-name" 
                    placeholder="Your Company Inc." 
                    required 
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="company-website">Company Website</Label>
                <Input 
                    id="company-website" 
                    type="url"
                    placeholder="https://yourcompany.com" 
                    required 
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create and Continue
            </Button>
        </form>
    );
}
