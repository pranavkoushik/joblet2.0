import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface CompanySelectionProps {
    onCompanySelected: (companyId: string) => void;
    onGoToCreate: () => void;
}

interface Company {
    id: string;
    name: string;
    website?: string;
}

export function CompanySelection({ onCompanySelected, onGoToCreate }: CompanySelectionProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [results, setResults] = useState<Company[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

    const handleSearch = async () => {
        if (searchQuery.length < 2) return;
        setLoading(true);
        // Placeholder API call
        const response = await api.searchCompanies(searchQuery);
        if(response.success){
            setResults(response.data);
        }
        setLoading(false);
    };

    return (
        <div>
            <div className="grid gap-2">
                <Label htmlFor="company-search">Search for your company</Label>
                <div className="flex gap-2">
                    <Input 
                        id="company-search" 
                        placeholder="Enter company name..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <Button onClick={handleSearch} disabled={loading}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
                    </Button>
                </div>
            </div>

            {results.length > 0 && (
                <div className="mt-4 grid gap-2">
                    {results.map(company => (
                        <Card 
                            key={company.id} 
                            className={`cursor-pointer ${selectedCompany?.id === company.id ? 'border-blue-500' : ''}`}
                            onClick={() => setSelectedCompany(company)}
                        >
                            <CardContent className="p-4">
                                <p className="font-semibold">{company.name}</p>
                                {company.website && <p className="text-sm text-muted-foreground">{company.website}</p>}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
            
            <div className="mt-6 flex flex-col items-center gap-4">
                {selectedCompany && (
                    <Button className="w-full" onClick={() => onCompanySelected(selectedCompany.id)}>
                        Join {selectedCompany.name}
                    </Button>
                )}

                <p className="text-sm text-muted-foreground">OR</p>
                
                <Button variant="outline" className="w-full" onClick={onGoToCreate}>
                    Create a new company profile
                </Button>
            </div>
        </div>
    );
}
