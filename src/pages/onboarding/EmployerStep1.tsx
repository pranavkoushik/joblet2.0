import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CompanySelection } from './CompanySelection';
import { CreateCompanyForm } from './CreateCompanyForm';
import { Button } from '../ui/button';

interface EmployerStep1Props {
  onNext: (data: any) => void;
}

export function EmployerStep1({ onNext }: EmployerStep1Props) {
    const [view, setView] = useState<'select' | 'create'>('select');

    const handleCompanySelected = (companyId: string) => {
        onNext({ company_id: companyId });
    };
    
    const handleCompanyCreated = (companyId: string) => {
        onNext({ company_id: companyId, is_new_company: true });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Company Association</CardTitle>
                <CardDescription>
                    {view === 'select' 
                        ? 'Find your company to join or create a new profile.'
                        : 'Enter details for your new company profile.'
                    }
                </CardDescription>
            </CardHeader>
            <CardContent>
                {view === 'select' ? (
                    <CompanySelection 
                        onCompanySelected={handleCompanySelected} 
                        onGoToCreate={() => setView('create')} 
                    />
                ) : (
                    <div>
                        <Button variant="link" onClick={() => setView('select')} className="mb-4 pl-0">
                            &larr; Back to search
                        </Button>
                        <CreateCompanyForm onCompanyCreated={handleCompanyCreated} />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
